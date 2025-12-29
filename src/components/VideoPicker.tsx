import React from 'react';
import {Dialog, Portal, Avatar} from 'react-native-paper';
import ImagePicker from 'react-native-image-crop-picker';
import {StyleSheet} from 'react-native';
import {useAppTheme} from '../contexts/ThemeContext';
import ThemedText from './themed/ThemedText';
import {TouchableWithoutFeedback} from 'react-native-gesture-handler';
import {
  IVideoStorage,
  TVideoFileData,
  TCombinedVideo,
} from '../types/video.type';
import ThemedView from './themed/ThemedView';
import {showToast} from '../utils/functions';

type VideoArrayChangeHandler = React.Dispatch<
  React.SetStateAction<(TCombinedVideo | null)[]>
>;

interface VideoPickerDialogProps {
  visible: boolean;
  onDismiss: () => void;
  onChange?: VideoArrayChangeHandler;
  videoArray?: (TCombinedVideo | null)[];
  selectedIndex?: number;
  removeOptionDisabled?: boolean;
  uploadingOptionDisabled?: boolean;
  title?: string;
  onUploadingVideo?: (video: TVideoFileData) => void;
  onUploadingMultipleVideos?: (videos: TVideoFileData[]) => void;
  onRemovingVideo?: (video?: IVideoStorage | TCombinedVideo) => void;
  selectedVideo?: IVideoStorage | undefined;
  maxAllowedVideos?: number;
}

const COMPRESS_QUALITY = 'HighestQuality';
const MAX_VIDEO_SIZE_MB = 50;
const MAX_VIDEO_SIZE_BYTES = MAX_VIDEO_SIZE_MB * 1024 * 1024;

const VideoPickerDialog = ({
  visible,
  onDismiss,
  onChange,
  videoArray = [],
  selectedIndex,
  removeOptionDisabled,
  uploadingOptionDisabled,
  title = 'Upload Video',
  onUploadingVideo,
  onUploadingMultipleVideos,
  onRemovingVideo,
  selectedVideo,
  maxAllowedVideos = 5,
}: VideoPickerDialogProps) => {
  const {theme} = useAppTheme();

  const isReplacing = selectedIndex !== undefined && videoArray[selectedIndex];
  const totalVideosSelected = videoArray.filter(Boolean).length;
  const remainingSlots = maxAllowedVideos - totalVideosSelected;

  const validateVideoSize = (video: TVideoFileData): boolean => {
    if (video.size && video.size > MAX_VIDEO_SIZE_BYTES) {
      const sizeMB = (video.size / (1024 * 1024)).toFixed(2);
      showToast(
        'error',
        `Video size (${sizeMB}MB) exceeds the maximum limit of ${MAX_VIDEO_SIZE_MB}MB. Please select a shorter or lower quality video.`
      );
      return false;
    }
    return true;
  };

  const handleResponse = (video: TVideoFileData | null) => {
    if (!video) return;

    if (!validateVideoSize(video)) {
      return;
    }

    if (onUploadingVideo) {
      onUploadingVideo(video);
    }
  };

  const handleMultipleResponse = (videos: TVideoFileData[]) => {
    if (!videos.length) return;

    const allowed = remainingSlots;

    if (allowed <= 0) {
      showToast('info', 'You have already used all video slots');
      return;
    }

    const validVideos = videos.filter(video => validateVideoSize(video));
    
    if (validVideos.length === 0) {
      return;
    }

    if (validVideos.length !== videos.length) {
      showToast(
        'info',
        `${videos.length - validVideos.length} video(s) exceeded size limit and were skipped`
      );
    }

    const selected = validVideos.slice(0, allowed);
    if (validVideos.length > allowed) {
      showToast(
        'error',
        `You can only select up to ${allowed} video${allowed > 1 ? 's' : ''}`,
      );
    }

    if (onUploadingMultipleVideos && selected.length > 0) {
      onUploadingMultipleVideos(selected);
    }
  };

  const openGallery = () => {
    const maxSelectable = isReplacing ? 1 : remainingSlots;

    if (maxSelectable <= 0 && !isReplacing) {
      showToast('info', 'All video slots are filled');
      return;
    }

    onDismiss();

    ImagePicker.openPicker({
      mediaType: 'video',
      multiple: !isReplacing,
      compressVideoPreset: COMPRESS_QUALITY,
      maxFiles: maxSelectable,
    })
      .then(videos => {
        const selectedVideos = Array.isArray(videos) ? videos : [videos];
        if (selectedVideos.length === 1) {
          handleResponse(selectedVideos[0] as TVideoFileData);
        } else {
          handleMultipleResponse(selectedVideos as TVideoFileData[]);
        }
      })
      .catch(e => {
        if (e.code === 'E_PICKER_CANCELLED') {
        } else {
          showToast('error', 'Failed to pick video');
        }
      });
  };

  const openCamera = () => {
    onDismiss();
    ImagePicker.openCamera({
      mediaType: 'video',
      compressVideoPreset: COMPRESS_QUALITY,
    })
      .then(video => {
        handleResponse(video as TVideoFileData);
      })
      .catch(e => {
        if (e.code === 'E_PICKER_CANCELLED') {
        } else {
          showToast('error', 'Failed to record video');
        }
      });
  };

  const removeVideo = () => {
    onDismiss();

    if (selectedIndex !== undefined && videoArray[selectedIndex]) {
      const videoToRemove = videoArray[selectedIndex];
      if (
        onRemovingVideo &&
        videoToRemove &&
        'public_id' in videoToRemove &&
        videoToRemove.public_id &&
        videoToRemove.secure_url
      ) {
        onRemovingVideo(videoToRemove as IVideoStorage);
      } else if (videoToRemove) {
        const updatedArray = [...videoArray] as (TCombinedVideo | null)[];
        updatedArray[selectedIndex] = null;
        if (onChange) {
          onChange(updatedArray);
        }
        showToast('success', 'Video removed locally.');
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
          <ThemedText style={styles.title}>{title}</ThemedText>
        </Dialog.Title>

        <ThemedView style={styles.subtitleContainer}>
          <ThemedText style={styles.subtitle}>
            Maximum video size: {MAX_VIDEO_SIZE_MB}MB
          </ThemedText>
        </ThemedView>

        <Dialog.Content style={styles.content}>
          <TouchableWithoutFeedback
            style={[styles.button, uploadingOptionDisabled && styles.disabled]}
            disabled={uploadingOptionDisabled}
            onPress={openCamera}>
            <ThemedView style={styles.buttonContainer}>
              <Avatar.Icon
                color={theme.colors.neutralLight}
                size={56}
                icon="video"
                style={[styles.icon, {backgroundColor: theme.colors.secondary}]}
              />
              <ThemedText style={styles.text}>Camera</ThemedText>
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
              <ThemedText style={styles.text}>Gallery</ThemedText>
            </ThemedView>
          </TouchableWithoutFeedback>

          <TouchableWithoutFeedback
            style={[styles.button, removeOptionDisabled && styles.disabled]}
            disabled={removeOptionDisabled}
            onPress={removeVideo}>
            <ThemedView style={styles.buttonContainer}>
              <Avatar.Icon
                color={theme.colors.neutralLight}
                size={56}
                icon="delete"
                style={[styles.icon, {backgroundColor: theme.colors.secondary}]}
              />
              <ThemedText style={styles.text}>Remove</ThemedText>
            </ThemedView>
          </TouchableWithoutFeedback>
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
  subtitleContainer: {
    paddingHorizontal: 24,
    paddingBottom: 8,
    backgroundColor: 'transparent',
  },
  subtitle: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    opacity: 0.7,
    textAlign: 'center',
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

export default VideoPickerDialog;