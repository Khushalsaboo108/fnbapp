import React, {useEffect, useRef, useState} from 'react';
import {
  NavigationProp,
  ParamListBase,
  RouteProp,
  useRoute,
} from '@react-navigation/native';
import {
  RefreshControl,
  StyleSheet,
} from 'react-native';
import useSWR, {mutate} from 'swr';
import {SwrConf} from '../../configs/swr-fetcher';
import {useLoadingDialog} from '../../contexts/LoadingContext';
import {useAppTheme} from '../../contexts/ThemeContext';
import {useFilter} from '../../contexts/FilterContext';
import ThemedView from '../../components/themed/ThemedView';
import ThemedText from '../../components/themed/ThemedText';
import ThemedSafeArea from '../../components/themed/ThemedSafeArea';
import ThemedScrollView from '../../components/themed/ThemedScrollView';
import DeckSwiper from 'react-native-deck-swiper';
import UserProfile from '../../components/UserProfile';
import LottieView from 'lottie-react-native';
import {profileGradient} from '../../assets/animations';
import UserServices from '../../services/user-api.service';
import {DEFAULT_FILTERS} from '../../constants/const';
import NativeAdCard from '../../components/ads/NativeAdCard';
import { AD_DISPLAY_CONFIG } from '../../configs/AdConfig';
import { adPreloadManager } from '../../components/ads/AdPreloadManager';

type HomeScreenRouteParams = {
  userId?: string;
  fromScreen?: string;
  refresh?: number;
};

const PRELOAD_THRESHOLD = 2;

const HomeScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const swiperRef = useRef(null);
  const loadingDialog = useLoadingDialog();
  const {filterState} = useFilter();
  const route = useRoute<RouteProp<{Home: HomeScreenRouteParams}, 'Home'>>();
  const {refresh, userId: singleUserId} = route.params || {};
  const [allSwiped, setAllSwiped] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isDeckActive, setIsDeckActive] = useState(true);
  const [swipeType, setSwipeType] = useState<'thumb' | 'confused' | null>(null);
  const [swipeCount, setSwipeCount] = useState(0);
  const [deckKey, setDeckKey] = useState(0);
  const isInitialMount = useRef(true);
  
  const [showAdOverlay, setShowAdOverlay] = useState(false);
  const [adKey, setAdKey] = useState(0);

  useEffect(() => {
    const initAds = async () => {
      try {
        await adPreloadManager.initializePreloading();
        console.log('Ads preloaded for HomeScreen');
      } catch (error) {
        console.error('Failed to initialize ad preloading:', error);
      }
    };
    
    initAds();

    return () => {
      adPreloadManager.clearAllAds();
    };
  }, []);

  if (singleUserId) {
    return <UserProfile navigation={navigation} />;
  }

  const {
    data: UsersPageData,
    isLoading: usersIsLoading,
    error: userError,
  } = useSWR(
    ['list/allUsers', page, filterState],
    () =>
      UserServices.getAllUser({
        ...filterState,
        page,
        limit: DEFAULT_FILTERS.limit,
      }),
    SwrConf.User.list(filterState).config,
  );

  useEffect(() => {
    if (UsersPageData?.data) {
      setUsers(prev => {
        if (page === 1) {
          if (
            prev.length > 0 &&
            UsersPageData.data.length > 0 &&
            prev[0]?.userId?._id === UsersPageData.data[0]?.userId?._id
          ) {
            return prev;
          }
          return UsersPageData.data;
        } else {
          const combined = [...prev, ...UsersPageData.data];
          const unique = combined.filter(
            (item, index, self) =>
              index ===
              self.findIndex(t => t?.userId?._id === item?.userId?._id),
          );
          return unique;
        }
      });

      if (UsersPageData.data.length < DEFAULT_FILTERS.limit) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }

      setIsLoadingMore(false);

      if (UsersPageData.data.length > 0) {
        setAllSwiped(false);
        setIsDeckActive(true);
      }
    } else if (page === 1) {
      setUsers([]);
      setHasMore(false);
    }
  }, [UsersPageData, page]);

  useEffect(() => {
    if (userError && isLoadingMore && page > 1) {
      setIsLoadingMore(false);
      setHasMore(false);
    }
  }, [userError, isLoadingMore, page]);

  const handleCardSwipe = (cardIndex: number) => {
    setSwipeCount(prev => {
      const newCount = prev + 1;
      
      if ((newCount + 1) % AD_DISPLAY_CONFIG.SWIPES_BEFORE_AD === 0) {
        console.log(`Next swipe will show ad, ensuring ad is ready`);
        if (adPreloadManager.isAdInventoryHealthy()) {
          adPreloadManager.preloadAd();
        }
      }
      
      if (newCount % AD_DISPLAY_CONFIG.SWIPES_BEFORE_AD === 0) {
        if (adPreloadManager.isAdInventoryHealthy()) {
          console.log(`Showing ad after ${newCount} swipes`);
          setShowAdOverlay(true);
          setAdKey(prevKey => prevKey + 1);
        } else {
          console.log(`Skipping ad - no inventory available`);
        }
      }
      
      return newCount;
    });

    const remainingUserCards = users.length - cardIndex - 1;
    
    if (hasMore && remainingUserCards <= PRELOAD_THRESHOLD && !isLoadingMore) {
      setIsLoadingMore(true);
      setPage(prev => prev + 1);
    }
  };

  const handleAllSwiped = () => {
    if (hasMore && !isLoadingMore) {
      setIsLoadingMore(true);
      setPage(prev => prev + 1);
    } else {
      if (swipeType === 'confused') {
        setTimeout(() => {
          setIsDeckActive(false);
          setUsers([]);
          setHasMore(true);
          setPage(1);
          setSwipeType(null);
          setSwipeCount(0);
          setShowAdOverlay(false);
          setDeckKey(prev => prev + 1);
          isInitialMount.current = true;
          
          mutate(['list/allUsers', 1, filterState], undefined, {
            revalidate: true,
          });
          
          setIsLoadingMore(true);
        }, 100);
      } else {
        setIsDeckActive(false);
        setUsers([]);
        setIsLoadingMore(false);
        setAllSwiped(true);
        setSwipeType(null);
        setSwipeCount(0);
        setShowAdOverlay(false);
      }
    }
  };

  const handleRefresh = () => {
    setAllSwiped(false);
    setPage(1);
    setUsers([]);
    setHasMore(true);
    setIsDeckActive(true);
    setSwipeType(null);
    setSwipeCount(0);
    setShowAdOverlay(false);
    setDeckKey(prev => prev + 1);
    isInitialMount.current = true;
    mutate(['list/allUsers', 1, filterState], undefined, {
      revalidate: true,
    });
  };

  const handleCloseAd = () => {
    console.log('Closing ad overlay');
    setShowAdOverlay(false);
  };

  const handleAdLoaded = () => {
    console.log('Ad loaded successfully');
  };

  const handleAdFailed = (error: any) => {
    console.log('Ad failed to load:', error);
    setShowAdOverlay(false);
  };

  const refreshControlComponent = (
    <RefreshControl
      refreshing={usersIsLoading && page === 1 && users.length === 0}
      onRefresh={handleRefresh}
    />
  );

  useEffect(() => {
    if (usersIsLoading && page === 1 && users.length === 0) {
      loadingDialog.show();
    } else {
      loadingDialog.hide();
    }
  }, [loadingDialog, usersIsLoading, page, users.length]);

  useEffect(() => {
    setPage(1);
    setHasMore(true);
    setUsers([]);
    setAllSwiped(false);
    setIsDeckActive(true);
    setSwipeType(null);
    setSwipeCount(0);
    setShowAdOverlay(false);
    setDeckKey(prev => prev + 1);
    isInitialMount.current = true;
    mutate(['list/allUsers', 1, filterState], undefined, {revalidate: true});
  }, [filterState, refresh]);

  const showLoader =
    (usersIsLoading && page === 1 && users.length === 0) ||
    (users.length === 0 && isLoadingMore && !allSwiped);

  return (
    <ThemedView lightColor={theme.colors.background} style={styles.root}>
      {showLoader ? (
        <ThemedView style={styles.loaderContainer}>
          <LottieView
            source={profileGradient}
            autoPlay
            loop={false}
            style={styles.lottieAnimation}
          />
        </ThemedView>
      ) : users.length > 0 && isDeckActive ? (
        <>
          <DeckSwiper
            key={`deck-${deckKey}`}
            keyExtractor={user => user?.userId?._id || ''}
            ref={swiperRef}
            cards={users}
            onSwiped={handleCardSwipe}
            onSwipedAll={handleAllSwiped}
            cardHorizontalMargin={0}
            cardVerticalMargin={0}
            cardIndex={0}
            stackSize={3}
            verticalSwipe={false}
            horizontalSwipe={false}
            backgroundColor={theme.colors.neutralLight}
            showSecondCard={true}
            infinite={false}
            renderCard={user => {
              if (!user) {
                return null;
              }

              return (
                <UserProfile
                  key={user?.userId?._id}
                  data={user}
                  navigation={navigation}
                  swiperRef={swiperRef}
                  onSwipeType={setSwipeType}
                />
              );
            }}
          />
          {showAdOverlay && (
            <ThemedView style={styles.adOverlay}>
              <NativeAdCard
                key={`ad-${adKey}`}
                onAdLoaded={handleAdLoaded}
                onAdFailedToLoad={handleAdFailed}
                onClose={handleCloseAd}
              />
            </ThemedView>
          )}
        </>
      ) : (
        <ThemedSafeArea>
          <ThemedScrollView refreshControl={refreshControlComponent}>
            <ThemedView style={styles.container}>
              <ThemedText
                style={styles.title}
                lightColor={theme.colors.neutralDark}>
                No Nearby Users
              </ThemedText>
              <LottieView
                source={profileGradient}
                autoPlay
                loop
                style={styles.lottieAnimation}
              />
              <ThemedText
                style={styles.text}
                lightColor={theme.colors.neutralDark}>
                Please change the filters{'\n'}to see users
              </ThemedText>
            </ThemedView>
          </ThemedScrollView>
        </ThemedSafeArea>
      )}
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  root: {flex: 1},
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontFamily: 'Poppins-Bold',
  },
  text: {
    textAlign: 'center',
    fontSize: 22,
    fontFamily: 'Poppins-Medium',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lottieAnimation: {
    width: '100%',
    height: 360,
  },
  adOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
});

export default HomeScreen;