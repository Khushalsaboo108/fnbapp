import React, {useState, useEffect, useRef} from 'react';
import {Image, StyleSheet, Dimensions, TouchableOpacity} from 'react-native';
import ThemedView from '../themed/ThemedView';
import {FlatList} from 'react-native-gesture-handler';
import Gallery from 'react-native-awesome-gallery';
import {Portal} from 'react-native-paper';
import {IStorage} from '../../types/image.type';
import BackButton from '../buttons/BackButton';
import NativeAdCard from '../ads/NativeAdCard';
import { adPreloadManager } from '../ads/AdPreloadManager';

const {width} = Dimensions.get('window');
const AD_FREQUENCY = 2;

interface ImageGridProps {
  images: IStorage[];
  showAds?: boolean;
}

interface GalleryItem {
  type: 'image' | 'ad';
  data?: IStorage;
  adKey?: number;
  id: string;
}

const ImageGrid = ({images, showAds = true}: ImageGridProps) => {
  const [isGalleryVisible, setGalleryVisible] = useState<boolean>(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [galleryData, setGalleryData] = useState<GalleryItem[]>([]);
  const adKeyCounter = useRef(0);
  const previousIndexRef = useRef<number>(0);

  useEffect(() => {
    const buildGalleryData = () => {
      if (!showAds || !images || images.length === 0) {
        return images.map(img => ({ 
          type: 'image' as const, 
          data: img,
          id: img.public_id 
        }));
      }

      const items: GalleryItem[] = [];
      let imageCount = 0;

      for (let i = 0; i < images.length; i++) {
        items.push({ 
          type: 'image', 
          data: images[i],
          id: images[i].public_id
        });
        imageCount++;

        if (imageCount % AD_FREQUENCY === 0 && i < images.length - 1) {
          if (adPreloadManager.isAdInventoryHealthy()) {
            const currentAdKey = adKeyCounter.current++;
            items.push({ 
              type: 'ad', 
              adKey: currentAdKey,
              id: `ad-${currentAdKey}`
            });
          }
        }
      }

      return items;
    };

    setGalleryData(buildGalleryData());
  }, [images, showAds]);

  useEffect(() => {
    if (showAds) {
      const initAds = async () => {
        try {
          await adPreloadManager.initializePreloading();
          console.log('Ads preloaded for ImageGrid');
        } catch (error) {
          console.error('Failed to initialize ad preloading:', error);
        }
      };
      
      initAds();
    }

    return () => {
      if (showAds) {
        adPreloadManager.clearAllAds();
      }
    };
  }, [showAds]);

  const openGallery = (imageIndex: number) => {
    let galleryIndex = 0;
    let imagesSeen = 0;

    for (let i = 0; i < galleryData.length; i++) {
      if (galleryData[i].type === 'image') {
        if (imagesSeen === imageIndex) {
          galleryIndex = i;
          break;
        }
        imagesSeen++;
      }
    }

    setSelectedIndex(galleryIndex);
    setCurrentIndex(galleryIndex);
    previousIndexRef.current = galleryIndex;
    setGalleryVisible(true);
  };

  const handleIndexChange = (newIndex: number) => {
    const previousIndex = previousIndexRef.current;
    const isMovingForward = newIndex > previousIndex;
    
    setCurrentIndex(newIndex);
    previousIndexRef.current = newIndex;

    if (isMovingForward && showAds && newIndex < galleryData.length - 1) {
      const nextItem = galleryData[newIndex + 1];
      if (nextItem && nextItem.type === 'ad' && adPreloadManager.isAdInventoryHealthy()) {
        console.log('Preloading upcoming ad in gallery');
        adPreloadManager.preloadAd();
      }
    }
  };

  const handleAdFailed = (adIndex: number) => {
    console.log(`Ad at index ${adIndex} failed to load, removing from gallery`);
    
    setGalleryData(prev => prev.filter((item, index) => index !== adIndex));
    
    if (currentIndex >= adIndex) {
      const newIndex = Math.max(0, currentIndex - 1);
      setCurrentIndex(newIndex);
      previousIndexRef.current = newIndex;
    }
  };

  const handleCloseGallery = () => {
    setGalleryVisible(false);
  };

  const renderGalleryItem = ({item, index}: {item: GalleryItem; index: number}) => {
    if (item.type === 'ad') {
      return (
        <NativeAdCard
          key={item.id}
          onAdLoaded={() => console.log('Gallery ad loaded')}
          onAdFailedToLoad={() => handleAdFailed(index)}
          onClose={() => console.log('Gallery ad dismissed via swipe')}
          isGalleryMode={true}
        />
      );
    }

    return (
      <Image
        key={item.id}
        source={{uri: item.data?.secure_url}}
        style={styles.galleryImage}
      />
    );
  };

  const isCurrentItemAd = galleryData[currentIndex]?.type === 'ad';

  return (
    images &&
    images.length !== 0 && (
      <ThemedView style={styles.container}>
        <FlatList
          data={images}
          renderItem={({item, index}: {item: IStorage; index: number}) => (
            <TouchableOpacity onPress={() => openGallery(index)}>
              <ThemedView style={styles.imageContainer}>
                <Image source={{uri: item.secure_url}} style={styles.image} />
              </ThemedView>
            </TouchableOpacity>
          )}
          keyExtractor={item => item.public_id}
          numColumns={3}
          scrollEnabled={false}
        />

        {isGalleryVisible && (
          <Portal>
            <>
              <Gallery
                data={galleryData}
                initialIndex={selectedIndex}
                renderItem={renderGalleryItem}
                pinchEnabled={false}
                onSwipeToClose={handleCloseGallery}
                onIndexChange={handleIndexChange}
              />
              
              {!isCurrentItemAd && (
                <ThemedView style={styles.backButtonContainer}>
                  <BackButton onPress={handleCloseGallery} />
                </ThemedView>
              )}
            </>
          </Portal>
        )}
      </ThemedView>
    )
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 3,
  },
  imageContainer: {
    padding: 2,
  },
  image: {
    width: width / 3 - 6,
    height: width / 3 - 6,
  },
  galleryImage: {
    width: '100%',
    height: '100%',
    objectFit: 'scale-down',
  },
  backButtonContainer: {
    position: 'absolute',
    top: 72,
    left: 20,
    zIndex: 10,
  },
});

export default ImageGrid;