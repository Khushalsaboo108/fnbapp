import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  StyleSheet,
  FlatList,
  Dimensions,
  TouchableOpacity,
  Modal,
  StatusBar,
  View,
  ViewToken,
} from 'react-native';
import { IVideoStorage } from '../../types/video.type';
import Video from 'react-native-video';
import MaterialCommunityIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import ThemedView from '../themed/ThemedView';
import NativeAdCard from '../ads/NativeAdCard';
import { adPreloadManager } from '../ads/AdPreloadManager';
import VideoPage from './VideoPage';

const { width } = Dimensions.get('window');
const AD_FREQUENCY = 2;

interface VideoGridProps {
  videos: IVideoStorage[];
  showAds?: boolean;
}

interface GalleryItem {
  type: 'video' | 'ad';
  data?: IVideoStorage;
  adKey?: number;
  id: string;
  videoIndex?: number;
}

const VideoGrid = ({ videos, showAds = true }: VideoGridProps) => {
  const [isModalVisible, setModalVisible] = useState<boolean>(false);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [galleryData, setGalleryData] = useState<GalleryItem[]>([]);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const galleryListRef = useRef<FlatList>(null);
  const adKeyCounter = useRef(0);

  useEffect(() => {
    const buildGalleryData = () => {
      const baseItems = videos.map((vid, index) => ({
        type: 'video' as const,
        data: vid,
        id: vid._id || vid.public_id,
        videoIndex: index,
      }));

      if (!showAds || videos.length === 0) return baseItems;

      const items: GalleryItem[] = [];
      let videoCount = 0;

      for (let i = 0; i < videos.length; i++) {
        items.push({
          type: 'video',
          data: videos[i],
          id: videos[i]._id || videos[i].public_id,
          videoIndex: i,
        });
        videoCount++;

        if (videoCount % AD_FREQUENCY === 0 && i < videos.length - 1) {
          if (adPreloadManager.isAdInventoryHealthy()) {
            const currentAdKey = adKeyCounter.current++;
            items.push({
              type: 'ad',
              adKey: currentAdKey,
              id: `ad-${currentAdKey}`,
            });
          }
        }
      }
      return items;
    };

    setGalleryData(buildGalleryData());
  }, [videos, showAds]);

  useEffect(() => {
    if (showAds) {
      adPreloadManager.initializePreloading().catch(console.error);
    }
    return () => {
      if (showAds) adPreloadManager.clearAllAds();
    };
  }, [showAds]);

  const openGallery = (startIndex: number) => {
    const targetVideoId = videos[startIndex]._id || videos[startIndex].public_id;
    const galleryIndex = galleryData.findIndex(item => item.id === targetVideoId);

    const initialIndex = galleryIndex !== -1 ? galleryIndex : 0;

    setCurrentIndex(initialIndex);
    setModalVisible(true);

    setTimeout(() => {
      galleryListRef.current?.scrollToIndex({ index: initialIndex, animated: false });
    }, 100);
  };

  const closeGallery = () => {
    setModalVisible(false);
  };

  const handleAdFailed = (adIndex: number) => {
    console.log(`Ad at index ${adIndex} failed, removing.`);
    setGalleryData(prev => prev.filter((_, idx) => idx !== adIndex));
  };

  const onViewableItemsChanged = useCallback(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0) {
      const visibleItem = viewableItems[0];
      const index = visibleItem.index;

      if (index !== null && index !== undefined) {
        setCurrentIndex(index);

        if (showAds && index < galleryData.length - 1) {
          const nextItem = galleryData[index + 1];
          if (nextItem.type === 'ad' && adPreloadManager.isAdInventoryHealthy()) {
            adPreloadManager.preloadAd();
          }
        }
      }
    }
  }, [galleryData, showAds]);

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  const renderGalleryItem = ({ item, index }: { item: GalleryItem; index: number }) => {
    if (item.type === 'ad') {
      return (
        <View style={styles.adContainer}>
          <NativeAdCard
            key={item.id}
            onAdLoaded={() => console.log('Video Gallery Ad Loaded')}
            onAdFailedToLoad={() => handleAdFailed(index)}
            onClose={() => galleryListRef.current?.scrollToIndex({ index: index + 1 })}
            isGalleryMode={true}
          />
        </View>
      );
    }

    if (!item.data) return null;

    return (
      <View style={styles.pageContainer}>
        <VideoPage
          video={item.data}
          isActive={currentIndex === index}
          index={item.videoIndex ?? 0}
          total={videos.length}
          onClose={closeGallery}
          isMuted={isMuted}
          toggleMute={() => setIsMuted(!isMuted)}
        />
      </View>
    );
  };

  const renderThumbnail = ({ item, index }: { item: IVideoStorage; index: number }) => (
    <TouchableOpacity onPress={() => openGallery(index)}>
      <ThemedView>
        <Video
          source={{ uri: item.secure_url }}
          style={styles.videoThumbnail}
          resizeMode="cover"
          paused={true}
          muted={true}
        />
        <ThemedView style={styles.playIconOverlay}>
          <MaterialCommunityIcon name="play-circle" color="#FFFFFF" size={32} />
        </ThemedView>
      </ThemedView>
    </TouchableOpacity>
  );

  if (!videos || videos.length === 0) return null;

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={videos}
        renderItem={renderThumbnail}
        keyExtractor={item => item._id || item.public_id}
        numColumns={3}
        columnWrapperStyle={{ gap: 4, marginBottom: 4 }}
        scrollEnabled={false}
      />

      <Modal
        visible={isModalVisible}
        animationType="fade"
        onRequestClose={closeGallery}
        supportedOrientations={['portrait']}
        statusBarTranslucent
      >
        <ThemedView style={styles.modalContainer} lightColor="black">
          <StatusBar hidden />
          <FlatList
            ref={galleryListRef}
            data={galleryData}
            renderItem={renderGalleryItem}
            keyExtractor={item => item.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={viewabilityConfig}
            initialNumToRender={1}
            maxToRenderPerBatch={1}
            windowSize={3}
            getItemLayout={(data, index) => ({
              length: width,
              offset: width * index,
              index,
            })}
          />
        </ThemedView>
      </Modal>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 3,
  },
  videoThumbnail: {
    width: width / 3 - 6,
    height: width / 3 - 6,
    position: 'relative',
    overflow: 'hidden',
  },
  playIconOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'black',
  },
  adContainer: {
    width: width,
    height: '100%',
    justifyContent: 'center',
    backgroundColor: 'black'
  },
  pageContainer: {
    width: width,
    height: '100%',
  }
});

export default VideoGrid;