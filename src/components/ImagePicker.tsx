import React from 'react';
import {Dialog, Portal, Avatar} from 'react-native-paper';
import ImagePicker from 'react-native-image-crop-picker';
import {StyleSheet} from 'react-native';
import {useAppTheme} from '../contexts/ThemeContext';
import ThemedText from './themed/ThemedText';
import {TouchableWithoutFeedback} from 'react-native-gesture-handler';
import {IStorage, TImageFileData, TCombinedImage} from '../types/image.type';
import ThemedView from './themed/ThemedView';
import {showToast} from '../utils/functions';

type ImageArrayChangeHandler = React.Dispatch<
  React.SetStateAction<(TCombinedImage | null)[]>
>;

type ProfilePictureChangeHandler = (
  newImageValue: TCombinedImage | null | undefined,
) => void;

interface ImagePickerDialogProps {
  visible: boolean;
  onDismiss: () => void;
  onChange?: ImageArrayChangeHandler;
  imageArray?: (TCombinedImage | null)[];
  selectedIndex?: number;
  removeOptionDisabled?: boolean;
  uploadingOptionDisabled?: boolean;
  onRecordVoice?: () => void;
  title?: string;
  onUploadingImage?: (image: TImageFileData) => void;
  onUploadingMultipleImages?: (images: TImageFileData[]) => void;
  onRemovingImage?: (image?: IStorage | TCombinedImage) => void;
  selectedImage?: IStorage | undefined;
  onProfilePictureChange?: ProfilePictureChangeHandler;
  profilePictureSelected?: boolean;
  profilePictureAlreadySet?: boolean;
  setProfilePictureChanged?: React.Dispatch<React.SetStateAction<boolean>>;
  maxAllowedImages?: number;
  showRemoveButton?: boolean;
}

const COMPRESS_QUALITY = 0.4;

const ImagePickerDialog = ({
  visible,
  onDismiss,
  onChange,
  imageArray = [],
  selectedIndex,
  removeOptionDisabled,
  uploadingOptionDisabled,
  onRecordVoice,
  title = 'Upload Photo',
  onUploadingImage,
  onUploadingMultipleImages,
  onRemovingImage,
  selectedImage,
  onProfilePictureChange,
  profilePictureSelected = false,
  profilePictureAlreadySet = false,
  setProfilePictureChanged,
  maxAllowedImages = 8,
  showRemoveButton = true,
}: ImagePickerDialogProps) => {
  const {theme} = useAppTheme();

  const isReplacing = selectedIndex !== undefined && imageArray[selectedIndex];
  const totalImagesSelected = imageArray.filter(Boolean).length;
  const remainingSlots = profilePictureSelected
    ? 1
    : maxAllowedImages - totalImagesSelected;

  const handleResponse = (image: TImageFileData | null) => {
    if (!image) return;

    const combinedImage: TCombinedImage = {...image};

    if (profilePictureSelected) {
      if (onProfilePictureChange) {
        onProfilePictureChange(combinedImage);
      }
      if (setProfilePictureChanged) setProfilePictureChanged(true);
    } else {
      if (!onChange) return;
      const updatedArray = [...imageArray] as (TCombinedImage | null)[];
      if (isReplacing && selectedIndex !== undefined) {
        updatedArray[selectedIndex] = combinedImage;
      } else if (selectedIndex !== undefined) {
        updatedArray[selectedIndex] = combinedImage;
      } else {
        const emptyIndex = updatedArray.findIndex(img => img === null);
        if (emptyIndex !== -1) {
          updatedArray[emptyIndex] = combinedImage;
        } else if (updatedArray.length < maxAllowedImages) {
          updatedArray.push(combinedImage);
        }
      }
      onChange(updatedArray.slice(0, maxAllowedImages));
      if (onUploadingImage && !isReplacing) {
        onUploadingImage(image);
      }
    }
  };

  const handleMultipleResponse = (images: TImageFileData[]) => {
    if (!images.length) return;

    const allowed = profilePictureSelected ? 1 : remainingSlots;

    if (allowed <= 0) {
      showToast('info', 'You have already used all image slots');
      return;
    }

    const selected = images.slice(0, allowed);
    if (images.length > allowed) {
      showToast(
        'error',
        `You can only select up to ${allowed} image${allowed > 1 ? 's' : ''}`,
      );
    }

    if (profilePictureSelected) {
      if (onProfilePictureChange) {
        onProfilePictureChange(selected[0]);
      }
      if (setProfilePictureChanged) setProfilePictureChanged(true);
      if (onUploadingImage) onUploadingImage(selected[0]);
    } else {
      if (!onChange) return;
      let updatedArray = [...imageArray] as (TCombinedImage | null)[];
      let newImagesForBackend: TImageFileData[] = [];

      let startIndex =
        selectedIndex !== undefined
          ? selectedIndex
          : updatedArray.findIndex(img => img === null);
      if (startIndex === -1) startIndex = 0;

      selected.forEach(newImage => {
        const combinedImage: TCombinedImage = {...newImage};

        let attempts = 0;
        let currentIndex = startIndex;

        while (attempts < maxAllowedImages) {
          if (updatedArray[currentIndex] === null) {
            updatedArray[currentIndex] = combinedImage;
            newImagesForBackend.push(newImage);
            startIndex = (currentIndex + 1) % maxAllowedImages;
            break;
          }
          currentIndex = (currentIndex + 1) % maxAllowedImages;
          attempts++;
        }
      });

      onChange(updatedArray.slice(0, maxAllowedImages));

      if (onUploadingMultipleImages && newImagesForBackend.length > 0) {
        onUploadingMultipleImages(newImagesForBackend);
      } else if (onUploadingImage) {
        newImagesForBackend.forEach(img => {
          onUploadingImage(img);
        });
      }
    }
  };

  const openGallery = () => {
    const maxSelectable = profilePictureSelected
      ? 1
      : isReplacing
      ? 1
      : remainingSlots;

    if (maxSelectable <= 0 && !isReplacing) {
      showToast('info', 'All image slots are filled');
      return;
    }

    onDismiss();

    ImagePicker.openPicker({
      width: 400,
      height: 400,
      cropping: profilePictureSelected || !!isReplacing,
      compressImageQuality: COMPRESS_QUALITY,
      multiple: !profilePictureSelected && !isReplacing,
      mediaType: 'photo',
      maxFiles: maxSelectable,
    })
      .then(images => {
        const selectedImages = Array.isArray(images) ? images : [images];
        if (
          selectedImages.length === 1 &&
          !profilePictureSelected &&
          !isReplacing
        ) {
          handleResponse(selectedImages[0]);
        } else if (
          selectedImages.length === 1 &&
          (profilePictureSelected || isReplacing)
        ) {
          handleResponse(selectedImages[0]);
        } else {
          handleMultipleResponse(selectedImages);
        }
      })
      .catch(e => {
        if (e.code === 'E_PICKER_CANCELLED') {
          console.log('Image picker cancelled');
        } else {
          console.error('Image picker error:', e);
          showToast('error', 'Failed to pick image');
        }
      });
  };

  const openCamera = () => {
    onDismiss();
    ImagePicker.openCamera({
      width: 400,
      height: 400,
      cropping: profilePictureSelected || !!isReplacing,
      compressImageQuality: COMPRESS_QUALITY,
    })
      .then(image => {
        handleResponse(image);
      })
      .catch(e => {
        if (e.code === 'E_PICKER_CANCELLED') {
          console.log('Camera cancelled');
        } else {
          console.error('Camera error:', e);
          showToast('error', 'Failed to take photo');
        }
      });
  };

  const removeImage = () => {
    onDismiss();

    if (profilePictureSelected) {
      if (onProfilePictureChange) onProfilePictureChange(null);
      if (setProfilePictureChanged) setProfilePictureChanged(true);
      if (onRemovingImage && selectedImage) {
        onRemovingImage(selectedImage);
      }
      showToast('success', 'Profile picture removed.');
    } else if (selectedIndex !== undefined && imageArray[selectedIndex]) {
      const imageToRemove = imageArray[selectedIndex];
      const updatedArray = [...imageArray] as (TCombinedImage | null)[];
      updatedArray[selectedIndex] = null;
      if (onChange) {
        onChange(updatedArray);
      }
      if (
        onRemovingImage &&
        imageToRemove &&
        'public_id' in imageToRemove &&
        imageToRemove.public_id &&
        imageToRemove.secure_url
      ) {
        onRemovingImage(imageToRemove as IStorage);
      } else if (imageToRemove) {
        showToast('success', 'Image removed locally.');
      }
    }
  };

  return (
    <Portal>
      <Dialog
        visible={visible}
        onDismiss={onDismiss}
        style={[
          styles.container,
          {backgroundColor: theme.colors.neutralLight},
        ]}>
        <Dialog.Title>
          <ThemedText style={styles.title} lightColor={theme.colors.neutralDark}>{title}</ThemedText>
        </Dialog.Title>

        <Dialog.Content style={styles.content}>
          <TouchableWithoutFeedback
            style={[styles.button, uploadingOptionDisabled && styles.disabled]}
            disabled={uploadingOptionDisabled}
            onPress={openCamera}>
            <ThemedView style={styles.buttonContainer}>
              <Avatar.Icon
                color={theme.colors.neutralLight}
                size={56}
                icon="camera"
                style={[styles.icon, {backgroundColor: theme.colors.secondary}]}
              />
              <ThemedText style={styles.text} lightColor={theme.colors.neutralDark}>Camera</ThemedText>
            </ThemedView>
          </TouchableWithoutFeedback>

          <TouchableWithoutFeedback
            style={[styles.button, uploadingOptionDisabled && styles.disabled]}
            disabled={uploadingOptionDisabled}
            onPress={openGallery}>
            <ThemedView style={styles.buttonContainer}>
              <Avatar.Icon
                color={theme.colors.neutralLight}
                size={56}
                icon="folder"
                style={[styles.icon, {backgroundColor: theme.colors.secondary}]}
              />
              <ThemedText style={styles.text} lightColor={theme.colors.neutralDark}>Gallery</ThemedText>
            </ThemedView>
          </TouchableWithoutFeedback>

          {onRecordVoice && (
            <TouchableWithoutFeedback
              style={styles.button}
              onPress={() => {
                onDismiss();
                onRecordVoice();
              }}>
              <ThemedView style={styles.buttonContainer}>
                <Avatar.Icon
                  color={theme.colors.neutralLight}
                  size={56}
                  icon="microphone"
                  style={[
                    styles.icon,
                    {backgroundColor: theme.colors.secondary},
                  ]}
                />
                <ThemedText style={styles.text} lightColor={theme.colors.neutralDark}>Voice</ThemedText>
              </ThemedView>
            </TouchableWithoutFeedback>
          )}

          {showRemoveButton && (
            <TouchableWithoutFeedback
              style={[styles.button, removeOptionDisabled && styles.disabled]}
              disabled={removeOptionDisabled}
              onPress={removeImage}>
              <ThemedView style={styles.buttonContainer}>
                <Avatar.Icon
                  color={theme.colors.neutralLight}
                  size={56}
                  icon="delete"
                  style={[
                    styles.icon,
                    {backgroundColor: theme.colors.secondary},
                  ]}
                />
                <ThemedText style={styles.text} lightColor={theme.colors.neutralDark}>Remove</ThemedText>
              </ThemedView>
            </TouchableWithoutFeedback>
          )}
        </Dialog.Content>

        <Dialog.Actions>
          <ThemedText
            style={styles.text}
            onPress={onDismiss}
            lightColor={theme.colors.primary}>
            Cancel
          </ThemedText>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 25,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Poppins-Medium',
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    flexWrap: 'wrap',
    rowGap: 8,
    columnGap: 8,
  },
  button: {
    padding: 8,
    borderRadius: 10,
  },
  buttonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginBottom: 4,
  },
  text: {
    fontFamily: 'Poppins-Medium',
  },
  disabled: {
    opacity: 0.6,
  },
});

export default ImagePickerDialog;
