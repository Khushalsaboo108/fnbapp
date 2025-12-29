import React, { useState, useEffect } from 'react';
import { StyleSheet, ActivityIndicator, Modal } from 'react-native';
import ThemedView from '../../../../components/themed/ThemedView';
import PhotosGrid from '../../../../components/PhotosGrid';
import ImagePickerDialog from '../../../../components/ImagePicker';
import { useAppTheme } from '../../../../contexts/ThemeContext';
import ThemedScrollView from '../../../../components/themed/ThemedScrollView';
import AuthFooter from '../../../../components/common/AuthFooter';
import useSWR, { mutate } from 'swr';
import { SwrConf } from '../../../../configs/swr-fetcher';
import { createFormData, showToast } from '../../../../utils/functions';
import { IStorage, TImageFileData, TCombinedImage, IUploadPhotosResponse } from '../../../../types/image.type';
import { PostServices } from '../../../../services/post-api.service';
import ThemedText from '../../../../components/themed/ThemedText';

const PhotosContent = () => {
  const { theme } = useAppTheme();

  const [visible, setVisible] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>();
  const [selectedImage, setSelectedImage] = useState<IStorage | undefined>();
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: Images } = useSWR(
    SwrConf.Images.post.key,
    SwrConf.Images.post.fetcher,
    SwrConf.Images.post.config,
  );

  const profilePicUploaded = true;
  const maxAllowedImages = profilePicUploaded ? 8 : 9;

  const [imageArray, setImageArray] = useState<(TCombinedImage | null)[]>([]);

  useEffect(() => {
    if (Images?.data) {
      const mappedImages: TCombinedImage[] = Images.data.map((img: IStorage) => ({
        path: img.secure_url,
        public_id: img.public_id,
        secure_url: img.secure_url,
        _id: img._id,
        size: 0,
        width: 0,
        height: 0,
        mime: 'image/jpeg',
        filename: img.public_id,
      }));

      const filled = mappedImages.slice(0, maxAllowedImages);
      const padded = filled.concat(Array(maxAllowedImages - filled.length).fill(null));
      setImageArray(padded);
    } else {
      setImageArray(Array(maxAllowedImages).fill(null));
    }
  }, [Images?.data, maxAllowedImages]);

  const handleImageChange = () => {
    mutate(SwrConf.Images.post.key);
  };

  const getApiErrorMessage = (error: any, fallback: string) => {
    console.log('getApiErrorMessage Error Object:', JSON.stringify(error, null, 2));

    if (error?.errors && Array.isArray(error.errors)) {
      return error.errors[0] || fallback;
    }

    if (error?.response?.data) {
      const data = error.response.data;
      if (typeof data === 'string') return data;
      if (data.message) return data.message;
      if (data.error) return data.error;
      if (data.errors && Array.isArray(data.errors)) {
        return data.errors.join(', ');
      }
    }

    if (error?.message) {
      return error.message;
    }

    return fallback;
  };

  const onUploadingImage = async (newImage: TImageFileData) => {
    const fd = createFormData(
      {
        uri: newImage.path,
        type: newImage.mime || 'image/jpeg',
        name: newImage.filename || `photo_${Date.now()}.jpg`,
      },
      'files',
    );

    if (!fd.getParts().length) {
      showToast('info', 'Image not selected!');
      return;
    }

    setIsUploading(true);
    try {
      const response: IUploadPhotosResponse = await PostServices.uploadImages(fd);
      showToast('success', response.message || 'Image uploaded successfully!');
      handleImageChange();
    } catch (error: any) {
      const errorMessage = getApiErrorMessage(error, 'Failed to upload image');
      showToast('error', errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  const onUploadingMultipleImages = async (images: TImageFileData[]) => {
    if (!images.length) return;

    setIsUploading(true);
    try {
      const fd = new FormData();
      images.forEach((img) => {
        fd.append('files', {
          uri: img.path,
          type: img.mime || 'image/jpeg',
          name: img.filename || `photo_${Date.now()}.jpg`,
        } as any);
      });

      const response: IUploadPhotosResponse = await PostServices.uploadImages(fd);

      showToast('success', response.message || `${images.length} image${images.length > 1 ? 's' : ''} uploaded successfully!`);
      handleImageChange();
    } catch (error: any) {
      const errorMessage = getApiErrorMessage(error, 'Failed to upload images');
      showToast('error', errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  const onRemovingImage = async (image?: IStorage | TCombinedImage) => {
    if (!image) {
      showToast('info', 'No image selected to remove.');
      return;
    }

    if (!('public_id' in image) || !image.public_id) {
      showToast('info', 'Cannot remove non-uploaded image from backend.');
      setImageArray(prev => {
        const filtered = prev.filter(v => v && v !== image);
        const filled = filtered.slice(0, maxAllowedImages);
        return filled.concat(Array(maxAllowedImages - filled.length).fill(null));
      });
      return;
    }

    setIsDeleting(true);
    try {
      const imageAsStorage = image as IStorage;

      setImageArray(prev => {
        const currentValid = prev.filter(v => v !== null && v.public_id !== imageAsStorage.public_id);
        const filled = currentValid.slice(0, maxAllowedImages);
        return filled.concat(Array(maxAllowedImages - filled.length).fill(null));
      });

      const response = await PostServices.deleteImages(imageAsStorage.public_id);
      if (response.message) {
        showToast('success', response.message);

        console.log('Mutating post/images keys...');
        mutate('post/images');

        mutate(
          (key: any) => typeof key === 'string' && (key.startsWith('post/images') || key.startsWith('post/')),
          undefined,
          { revalidate: true }
        );
      }
    } catch (error: any) {
      const errorMessage = getApiErrorMessage(error, 'Failed to delete image');
      showToast('error', errorMessage);
      mutate('post/images');
      mutate(
        (key: any) => typeof key === 'string' && (key.startsWith('post/images') || key.startsWith('post/')),
        undefined,
        { revalidate: true }
      );
    } finally {
      setIsDeleting(false);
      handleDismiss();
    }
  };

  const currentImageCount = imageArray.filter(Boolean).length;
  const remainingSlots = maxAllowedImages - currentImageCount;

  const handleDismiss = () => {
    setVisible(false);
    setSelectedImage(undefined);
    setSelectedIndex(undefined);
  };

  const handleImagePick = (index: number) => {
    const image = imageArray[index];

    if (image && 'public_id' in image && image.public_id && image.secure_url) {
      setSelectedIndex(index);
      setSelectedImage({
        public_id: image.public_id,
        secure_url: image.secure_url,
        _id: image._id,
      } as IStorage);
    } else {
      setSelectedIndex(undefined);
      setSelectedImage(undefined);
    }

    setVisible(true);
  };

  const gridSize = currentImageCount < maxAllowedImages
    ? currentImageCount + 1
    : currentImageCount;

  return (
    <>
      <ThemedScrollView lightColor={theme.colors.background}>
        <ThemedView style={styles.container}>
          <PhotosGrid
            photos={imageArray}
            onImagePick={handleImagePick}
            setVisible={setVisible}
            gridSize={gridSize}
            setSelectedImage={setSelectedImage}
          />

          <ImagePickerDialog
            visible={visible}
            onDismiss={handleDismiss}
            onChange={setImageArray}
            onUploadingImage={onUploadingImage}
            onUploadingMultipleImages={onUploadingMultipleImages}
            onRemovingImage={onRemovingImage}
            selectedIndex={selectedIndex}
            selectedImage={selectedImage}
            imageArray={imageArray}
            uploadingOptionDisabled={remainingSlots <= 0 || isUploading || isDeleting}
            removeOptionDisabled={!selectedImage || isUploading || isDeleting}
            title={`Upload Photo (${remainingSlots} left)`}
            maxAllowedImages={maxAllowedImages}
          />
        </ThemedView>

        <AuthFooter footerText="" handleOnPress={() => null} linkText="" />
      </ThemedScrollView>

      <Modal
        visible={isUploading}
        transparent={true}
        animationType="fade"
        statusBarTranslucent={true}
      >
        <ThemedView style={styles.uploadingOverlay}>
          <ThemedView style={styles.uploadingContainer}>
            <ActivityIndicator size="large" color="#FFFFFF" />
            <ThemedText style={styles.uploadingText} lightColor={theme.colors.neutralLight}>
              Uploading photos...
            </ThemedText>
          </ThemedView>
        </ThemedView>
      </Modal>

      <Modal
        visible={isDeleting}
        transparent={true}
        animationType="fade"
        statusBarTranslucent={true}
      >
        <ThemedView style={styles.uploadingOverlay}>
          <ThemedView style={styles.uploadingContainer}>
            <ActivityIndicator size="large" color="#FFFFFF" />
            <ThemedText style={styles.uploadingText} lightColor={theme.colors.neutralLight}>
              Removing photo...
            </ThemedText>
          </ThemedView>
        </ThemedView>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  uploadingOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadingContainer: {
    alignItems: 'center',
    gap: 16,
    backgroundColor: 'transparent',
  },
  uploadingText: {
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
    color: '#FFFFFF',
  },
});

export default PhotosContent;