import React, { useState, useEffect } from 'react';
import { StyleSheet, ActivityIndicator, Modal } from 'react-native';
import ThemedView from '../../../../components/themed/ThemedView';
import VideosGrid from '../../../../components/VideosGrid';
import { useAppTheme } from '../../../../contexts/ThemeContext';
import ThemedScrollView from '../../../../components/themed/ThemedScrollView';
import AuthFooter from '../../../../components/common/AuthFooter';
import useSWR, { mutate } from 'swr';
import { SwrConf } from '../../../../configs/swr-fetcher';
import { createFormData, showToast } from '../../../../utils/functions';
import {
  IVideoStorage,
  TVideoFileData,
  TCombinedVideo,
} from '../../../../types/video.type';
import { PostServices } from '../../../../services/post-api.service';
import ThemedText from '../../../../components/themed/ThemedText';
import { IUploadVideosResponse } from '../../../../types/post-register-api.type';
import VideoPickerDialog from '../../../../components/VideoPicker';

const VideosContent = () => {
  const { theme } = useAppTheme();

  const [visible, setVisible] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>();
  const [selectedVideo, setSelectedVideo] = useState<
    IVideoStorage | undefined
  >();
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: Videos } = useSWR(
    SwrConf.Videos.post.key,
    SwrConf.Videos.post.fetcher,
    SwrConf.Videos.post.config,
  );

  const maxAllowedVideos = 5;

  const [videoArray, setVideoArray] = useState<(TCombinedVideo | null)[]>([]);

  useEffect(() => {
    if (Videos?.data) {
      const mappedVideos: TCombinedVideo[] = Videos.data.map(
        (vid: IVideoStorage) => ({
          path: vid.secure_url,
          public_id: vid.public_id,
          secure_url: vid.secure_url,
          _id: vid._id,
          size: 0,
          width: 0,
          height: 0,
          mime: 'video/mp4',
          filename: vid.public_id,
          duration: vid.duration,
        }),
      );

      const filled = mappedVideos.slice(0, maxAllowedVideos);
      const padded = filled.concat(
        Array(maxAllowedVideos - filled.length).fill(null),
      );
      setVideoArray(padded);
    } else {
      setVideoArray(Array(maxAllowedVideos).fill(null));
    }
  }, [Videos?.data, maxAllowedVideos]);

  const handleVideoChange = () => {
    mutate(SwrConf.Videos.post.key);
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

  const onUploadingVideo = async (newVideo: TVideoFileData) => {
    const fd = createFormData(
      {
        uri: newVideo.path,
        type: newVideo.mime || 'video/mp4',
        name: newVideo.filename || `video_${Date.now()}.mp4`,
      },
      'files',
    );

    if (!fd.getParts().length) {
      showToast('info', 'Video not selected!');
      return;
    }

    setIsUploading(true);
    try {
      const response: IUploadVideosResponse = await PostServices.uploadVideos(fd);
      showToast('success', response.message || 'Video uploaded successfully!');
      handleVideoChange();
    } catch (error: any) {
      const errorMessage = getApiErrorMessage(error, 'Failed to upload video');
      showToast('error', errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  const onUploadingMultipleVideos = async (videos: TVideoFileData[]) => {
    if (!videos.length) return;

    setIsUploading(true);
    try {
      const fd = new FormData();
      videos.forEach(vid => {
        fd.append('files', {
          uri: vid.path,
          type: vid.mime || 'video/mp4',
          name: vid.filename || `video_${Date.now()}.mp4`,
        } as any);
      });

      const response: IUploadVideosResponse = await PostServices.uploadVideos(fd);

      showToast(
        'success',
        response.message ||
        `${videos.length} video${videos.length > 1 ? 's' : ''
        } uploaded successfully!`,
      );
      handleVideoChange();
    } catch (error: any) {
      const errorMessage = getApiErrorMessage(error, 'Failed to upload videos');
      showToast('error', errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  const onRemovingVideo = async (video?: IVideoStorage | TCombinedVideo) => {
    if (!video) {
      showToast('info', 'No video selected to remove.');
      return;
    }

    if (!('public_id' in video) || !video.public_id) {
      showToast('info', 'Cannot remove non-uploaded video from backend.');
      setVideoArray(prev => {
        const filtered = prev.filter(v => v && v !== video);
        const filled = filtered.slice(0, maxAllowedVideos);
        return filled.concat(Array(maxAllowedVideos - filled.length).fill(null));
      });
      return;
    }

    setIsDeleting(true);
    try {
      const videoAsStorage = video as IVideoStorage;
      setVideoArray(prev => {
        const currentValid = prev.filter(v => v !== null && v.public_id !== videoAsStorage.public_id);
        const filled = currentValid.slice(0, maxAllowedVideos);
        return filled.concat(Array(maxAllowedVideos - filled.length).fill(null));
      });

      const response = await PostServices.deleteVideos(videoAsStorage.public_id);
      if (response.message) {
        showToast('success', response.message);

        console.log('Mutating post/videos keys...');
        mutate('post/videos');

        mutate(
          (key: any) => typeof key === 'string' && key.startsWith('post/videos'),
          undefined,
          { revalidate: true }
        );
      }
    } catch (error: any) {
      const errorMessage = getApiErrorMessage(error, 'Failed to delete video');
      showToast('error', errorMessage);
      mutate('post/videos');
    } finally {
      setIsDeleting(false);
      handleDismiss();
    }
  };

  const currentVideoCount = videoArray.filter(Boolean).length;
  const remainingSlots = maxAllowedVideos - currentVideoCount;

  const handleDismiss = () => {
    setVisible(false);
    setSelectedVideo(undefined);
    setSelectedIndex(undefined);
  };

  const handleVideoPick = (index: number) => {
    const video = videoArray[index];

    if (video && 'public_id' in video && video.public_id && video.secure_url) {
      setSelectedIndex(index);
      setSelectedVideo({
        public_id: video.public_id,
        secure_url: video.secure_url,
        _id: video._id,
        duration: video.duration,
      } as IVideoStorage);
    } else {
      setSelectedIndex(index);
      setSelectedVideo(undefined);
    }

    setVisible(true);
  };

  const gridSize =
    currentVideoCount < maxAllowedVideos
      ? currentVideoCount + 1
      : currentVideoCount;

  return (
    <>
      <ThemedScrollView lightColor={theme.colors.background}>
        <ThemedView style={styles.container}>
          <VideosGrid
            videos={videoArray}
            onVideoPick={handleVideoPick}
            setVisible={setVisible}
            gridSize={gridSize}
            setSelectedVideo={setSelectedVideo}
          />

          <VideoPickerDialog
            visible={visible}
            onDismiss={handleDismiss}
            onChange={setVideoArray}
            onUploadingVideo={onUploadingVideo}
            onUploadingMultipleVideos={onUploadingMultipleVideos}
            onRemovingVideo={onRemovingVideo}
            selectedIndex={selectedIndex}
            selectedVideo={selectedVideo}
            videoArray={videoArray}
            uploadingOptionDisabled={
              remainingSlots <= 0 || isUploading || isDeleting
            }
            removeOptionDisabled={!selectedVideo || isUploading || isDeleting}
            title={`Upload Video (${remainingSlots} left)`}
            maxAllowedVideos={maxAllowedVideos}
          />
        </ThemedView>

        <AuthFooter footerText="" handleOnPress={() => null} linkText="" />
      </ThemedScrollView>

      <Modal
        visible={isUploading}
        transparent={true}
        animationType="fade"
        statusBarTranslucent={true}>
        <ThemedView style={styles.uploadingOverlay}>
          <ThemedView style={styles.uploadingContainer}>
            <ActivityIndicator size="large" color="#FFFFFF" />
            <ThemedText style={styles.uploadingText}>
              Uploading videos...
            </ThemedText>
          </ThemedView>
        </ThemedView>
      </Modal>

      <Modal
        visible={isDeleting}
        transparent={true}
        animationType="fade"
        statusBarTranslucent={true}>
        <ThemedView style={styles.uploadingOverlay}>
          <ThemedView style={styles.uploadingContainer}>
            <ActivityIndicator size="large" color="#FFFFFF" />
            <ThemedText style={styles.uploadingText}>
              Removing video...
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

export default VideosContent;