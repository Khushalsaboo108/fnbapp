import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  Image,
  TouchableOpacity, 
  Platform, 
  Dimensions, 
  Animated, 
  StatusBar 
} from 'react-native';
import { 
  NativeAd,
  NativeAdView, 
  NativeAsset,
  NativeAssetType,
  NativeMediaView,
} from 'react-native-google-mobile-ads';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../contexts/ThemeContext';
import { adPreloadManager } from './AdPreloadManager';
import ThemedText from '../themed/ThemedText';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface NativeAdCardProps {
  onAdLoaded?: () => void;
  onAdFailedToLoad?: (error: any) => void;
  onClose?: () => void;
  isGalleryMode?: boolean;
}

const NativeAdCard: React.FC<NativeAdCardProps> = ({
  onAdLoaded,
  onAdFailedToLoad,
  onClose,
  isGalleryMode = false,
}) => {
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [nativeAd, setNativeAd] = useState<NativeAd | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const isMounted = useRef(true);
  const loadTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const TAB_BAR_HEIGHT = 70; 

  useEffect(() => {
    isMounted.current = true;
    loadAd();
    
    return () => {
      isMounted.current = false;
      if (loadTimeoutRef.current) {
        clearTimeout(loadTimeoutRef.current);
      }
      if (nativeAd) {
        nativeAd.destroy();
      }
    };
  }, []);

  const loadAd = async () => {
    try {
      setIsLoading(true);
      setLoadFailed(false);
      console.log('Requesting ad from preload manager...');
      loadTimeoutRef.current = setTimeout(() => {
        if (isMounted.current && isLoading) {
          console.warn('Ad load timeout - treating as failure');
          handleLoadFailure('Ad load timeout');
        }
      }, 5000);

      const ad = await adPreloadManager.getPreloadedAd();

      if (loadTimeoutRef.current) {
        clearTimeout(loadTimeoutRef.current);
      }

      if (!isMounted.current) {
        ad?.destroy();
        return;
      }

      if (!ad || !ad.headline) {
        console.warn('No valid ad available');
        handleLoadFailure('No ad available');
        return;
      }

      console.log('Ad loaded and ready to display');
      setNativeAd(ad);
      setIsLoading(false);
      onAdLoaded?.();
    } catch (error) {
      console.error('Error loading ad:', error);
      if (isMounted.current) {
        handleLoadFailure(error);
      }
    }
  };

  const handleLoadFailure = (error: any) => {
    setIsLoading(false);
    setLoadFailed(true);
    onAdFailedToLoad?.(error);
    
    setTimeout(() => {
      if (isMounted.current) {
        onClose?.();
      }
    }, 300);
  };

  const handleClose = () => {
    Animated.timing(slideAnim, {
      toValue: SCREEN_HEIGHT,
      duration: 300,
      useNativeDriver: true,
    }).start(() => onClose?.());
  };

  if (loadFailed) {
    return null;
  }

  if (isLoading) {
    return (
      <Animated.View style={[
        styles.fullScreenContainer, 
        { 
          backgroundColor: theme.colors.background,
          transform: [{ translateY: slideAnim }] 
        }
      ]}>
        <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingIcon}>📢</Text>
          <ThemedText style={styles.loadingText}>Loading advertisement...</ThemedText>
        </View>
      </Animated.View>
    );
  }

  if (!nativeAd) {
    return null;
  }

  return (
    <Animated.View style={[
      styles.fullScreenContainer, 
      { transform: [{ translateY: slideAnim }] }
    ]}>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />
      <NativeAdView nativeAd={nativeAd} style={[styles.nativeAdViewContainer, {backgroundColor: theme.colors.background}]}>
        <NativeMediaView 
          style={[
            styles.fullMedia, 
            { 
              top: insets.top,
              bottom: insets.bottom + TAB_BAR_HEIGHT
            }
          ]}
          resizeMode="contain"
        />
        <View style={[
          styles.topControlsAdBadge, 
          { top: insets.top + (Platform.OS === 'ios' ? 10 : 20) } 
        ]}>
          <View style={[styles.adBadge, { borderColor: theme.colors.neutralLight }]}>
            <Text style={[styles.adBadgeText, { color: theme.colors.neutralLight }]}>Ad</Text>
          </View>
        </View>
        <View style={[
          styles.bottomContainer, 
          { bottom: insets.bottom + TAB_BAR_HEIGHT + 40 }
        ]}>
          <View style={styles.contentCard}>
            <View style={styles.cardRow}>
              <View style={styles.leftContent}>
                <View style={styles.row}>
                  {nativeAd.icon && (
                    <NativeAsset assetType={NativeAssetType.ICON}>
                      <Image source={{ uri: nativeAd.icon.url }} style={styles.iconImageSmall} />
                    </NativeAsset>
                  )}
                  <View style={styles.textData}>
                    <NativeAsset assetType={NativeAssetType.HEADLINE}>
                      <Text style={styles.headline} numberOfLines={1}>
                        {nativeAd.headline}
                      </Text>
                    </NativeAsset>

                    {nativeAd.advertiser && (
                      <NativeAsset assetType={NativeAssetType.ADVERTISER}>
                        <Text style={styles.advertiser} numberOfLines={1}>
                          {nativeAd.advertiser}
                        </Text>
                      </NativeAsset>
                    )}
                  </View>
                </View>
                {nativeAd.body && (
                  <NativeAsset assetType={NativeAssetType.BODY}>
                    <Text style={styles.bodyTextCompact} numberOfLines={2}>
                      {nativeAd.body}
                    </Text>
                  </NativeAsset>
                )}
              </View>
              {nativeAd.callToAction && (
                <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
                  <View style={[styles.ctaButtonCompact, { backgroundColor: theme.colors.primary }]}>
                    <Text style={styles.ctaText}>{nativeAd.callToAction}</Text>
                  </View>
                </NativeAsset>
              )}
            </View>
          </View>
        </View>
      </NativeAdView>
      {!isGalleryMode && (
        <TouchableOpacity
          style={[
            styles.closeButton,
            { 
              top: insets.top + (Platform.OS === 'ios' ? 10 : 20),
              right: 20 
            }
          ]}
          onPress={handleClose}
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
          activeOpacity={0.7}
        >
          <Text style={styles.closeIconText}>✕</Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  fullScreenContainer: {
    flex: 1,
    height: SCREEN_HEIGHT,
    width: SCREEN_WIDTH,
    backgroundColor: '#000',
  },
  nativeAdViewContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: '#000',
  },
  fullMedia: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  topControlsAdBadge: {
    position: 'absolute',
    left: 20,
    zIndex: 10,
  },
  adBadge: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 3,
    minWidth: 15,
    minHeight: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    marginTop: 3,
  },
  adBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  closeButton: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  closeIconText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '300',
  },
  bottomContainer: {
    position: 'absolute',
    left: 15,
    right: 15,
    zIndex: 11,
  },
  contentCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 10,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconImageSmall: {
    width: 32,
    height: 32,
    borderRadius: 6,
    marginRight: 8,
  },
  textData: {
    flex: 1,
  },
  headline: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  advertiser: {
    fontSize: 12,
    color: '#666',
  },
  ctaText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftContent: {
    flex: 1,
    paddingRight: 12,
  },
  bodyTextCompact: {
    fontSize: 12,
    color: '#444',
    lineHeight: 16,
    marginTop: 4,
  },
  ctaButtonCompact: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingIcon: {
    fontSize: 64,
  },
  loadingText: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
  },
});

export default NativeAdCard;