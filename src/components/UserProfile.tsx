import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Platform,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import { Icon } from 'react-native-paper';
import Swiper from 'react-native-swiper';
import Animated, {
  interpolate,
  useAnimatedRef,
  useAnimatedStyle,
  useScrollViewOffset,
} from 'react-native-reanimated';
import { useAppTheme } from '../contexts/ThemeContext';
import ThemedView from './themed/ThemedView';
import ThemedText from './themed/ThemedText';
import CustomButton from './common/Button';
import {
  NavigationProp,
  ParamListBase,
  RouteProp,
  useFocusEffect,
  useRoute,
} from '@react-navigation/native';
import { IAllUsersData } from '../types/user-api.type';
import { useLoadingDialog } from '../contexts/LoadingContext';
import { calculateAge, showToast } from '../utils/functions';
import { GoogleMapsServices } from '../services/google-maps-api.service';
import RBSheet from 'react-native-raw-bottom-sheet';
import AuthFooter from './common/AuthFooter';
import { LikeApiService } from '../services/like-api.service';
import useSWR, { mutate } from 'swr';
import { SwrConf } from '../configs/swr-fetcher';
import { useTranslation } from 'react-i18next';
import {
  ConfusedIcon,
  DummyProfileIcon,
  FlowerIcon,
  ProfileActiveHeartIcon,
  ProfileHeartIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from '../assets/images';
import EntertainingBadge from './profile/EntertainingBadge';
import DistanceBadge from './profile/DistanceBadge';
import { ThumbApiService } from '../services/thumb-api.service';
import { RefreshControl } from 'react-native-gesture-handler';
import { useFilter } from '../contexts/FilterContext';
import ImageGrid from './common/ImageGrid';
import { FlowersService } from '../services/flowers-api.service';
import BackButton from './buttons/BackButton';
import ThemedSafeArea from './themed/ThemedSafeArea';
import ThemedScrollView from './themed/ThemedScrollView';
import LottieView from 'lottie-react-native';
import { profileGradient } from '../assets/animations';
import UserServices from '../services/user-api.service';
import CustomModal from './common/Modal';
import { BlockApiService } from '../services/block-api.service';
import VideoGrid from './common/VideoGrid';

const IMG_HEIGHT = 500;
const ICON_SIZE = 36;

interface IPassedConnection {
  _id: string;
  targetUserId: {
    _id: string;
  };
}

interface UserProfileProps {
  navigation: NavigationProp<ParamListBase>;
  swiperRef?: React.MutableRefObject<any>;
  data?: IAllUsersData;
  onSwipeType?: (type: 'thumb' | 'confused') => void;
}

const UserProfile = ({
  navigation,
  swiperRef,
  data,
  onSwipeType
}: UserProfileProps) => {
  console.log('UserProfile component mounted');
  const { theme } = useAppTheme();
  const { t } = useTranslation('userProfile');
  const loadingDialog = useLoadingDialog();
  const { filterState } = useFilter();

  const route = useRoute<RouteProp<any>>();
  const singleUserId = route?.params?.userId || '';
  const fromScreen = route?.params?.fromScreen || '';
  const [singleUser, setSingleUser] = useState<IAllUsersData | null>(null);
  const [singleUserIsLoading, setSingleUserIsLoading] = useState(false);
  const [blockModalVisible, setBlockModalVisible] = useState(false);

  const [isLiked, setIsLiked] = useState(() => {
    return data?.isLike ?? data?.userId?.isLike ?? false;
  });
  const [locationAddress, setLocationAddress] = useState<string | null>(null);
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollOffset = useScrollViewOffset(scrollRef);
  const bottomSheetRef = useRef<any>(null);
  let userId = singleUserId ? singleUserId : data?.userId?._id;

  const { data: UserImages, isLoading: otherUsersImageLoading } = useSWR(
    SwrConf.Images.otherUserPost(singleUserId ? singleUserId : userId).key,
    SwrConf.Images.otherUserPost(singleUserId ? singleUserId : userId).fetcher,
    SwrConf.Images.otherUserPost(singleUserId ? singleUserId : userId).config,
  );

  const { data: UserPrompts, isLoading: userPromptsLoading } = useSWR(
    userId ? SwrConf.Prompts.getUserPrompts(userId).key : null,
    userId ? SwrConf.Prompts.getUserPrompts(userId).fetcher : null,
    userId ? SwrConf.Prompts.getUserPrompts(userId).config : undefined,
  );

  const { data: PassedData } = useSWR(
    SwrConf.Thumb.paginate().key,
    SwrConf.Thumb.paginate().fetcher,
    SwrConf.Thumb.paginate().config,
  );

  const { data: ConnectionsData } = useSWR(
    SwrConf.Connections.get.key,
    SwrConf.Connections.get.fetcher,
    SwrConf.Connections.get.config,
  );

  const { data: totalFlowers, error } = useSWR(
    SwrConf.Flowers.count,
    FlowersService.getFlowersCount,
  );

  const { data: UserVideos, isLoading: otherUsersVideoLoading } = useSWR(
    SwrConf.Videos.otherUserPost(singleUserId ? singleUserId : userId).key,
    SwrConf.Videos.otherUserPost(singleUserId ? singleUserId : userId).fetcher,
    SwrConf.Videos.otherUserPost(singleUserId ? singleUserId : userId).config,
  );

  const flowerCount = totalFlowers?.totalFlowers ?? 0;

  if (error) {
    console.error('Error fetching total flowers:', error);
  }

  const imageAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: interpolate(
            scrollOffset.value,
            [-IMG_HEIGHT, 0, IMG_HEIGHT],
            [-IMG_HEIGHT / 2, 0, IMG_HEIGHT * 0.75],
          ),
        },
        {
          scale: interpolate(
            scrollOffset.value,
            [-IMG_HEIGHT, 0, IMG_HEIGHT],
            [2, 1, 1],
          ),
        },
      ],
    };
  });

  const handleLike = async () => {
    if (data || singleUser) {
      const userId = singleUser?.userId._id
        ? singleUser?.userId._id
        : data?.userId?._id;
      if (userId) {
        try {
          let response;
          if (isLiked) {
            response = await LikeApiService.deleteLike(userId);
            console.log('Unlike targetUserId: ', userId);
            setIsLiked(false);
            mutate(SwrConf.Likes.likedByMe.key, async (currentLikes: any) => {
              return {
                ...currentLikes,
                data: currentLikes.data.filter(
                  (like: any) => like.targetUserId._id !== userId,
                ),
              };
            });
          } else {
            response = await LikeApiService.createLike({
              targetUserId: userId,
            });
            console.log('Liked targetUserId: ', userId);
            setIsLiked(true);
            mutate(SwrConf.Likes.likedByMe.key, async (currentLikes: any) => {
              return {
                ...currentLikes,
                data: [...currentLikes.data, { targetUserId: userId }],
              };
            });
          }
          console.log('Like Response: ', response.message);
        } catch (error) {
          console.error('Failed to like/unlike the profile: ', error);
        }
      }
    }
  };

  const handleThumbPress = async (isThumbsUpPress: boolean) => {
    onSwipeType?.('thumb');
    if (data || singleUser) {
      const userId = singleUser?.userId._id
        ? singleUser?.userId._id
        : data?.userId?._id;
      if (!userId) {
        return;
      }
      try {
        const response = await ThumbApiService.setThumbsUpAndDown({
          targetUserId: userId,
          type: isThumbsUpPress,
        });
        if (
          PassedData &&
          Array.isArray(PassedData.data) &&
          PassedData.data.length > 0
        ) {
          const newPassedData = PassedData.data.filter(
            item => item?.targetUserId?._id !== userId,
          );
          mutate(
            SwrConf.Thumb.paginate().key,
            { ...PassedData, data: newPassedData },
            false,
          );
        }
        if (
          ConnectionsData &&
          Array.isArray(ConnectionsData.data) &&
          ConnectionsData.data.length > 0
        ) {
          const updatedConnections = ConnectionsData.data.filter(
            item => item._id !== userId,
          );
          mutate(
            SwrConf.Connections.get.key,
            { ...ConnectionsData, data: updatedConnections },
            false,
          );
        }
        if (singleUser) {
          navigation.goBack();
        }
        console.log('Thumb API Response:', response);
      } catch (error) {
        console.error('Failed to send thumb action:', error);
      }
    }
  };

  const refreshControl = (
    <RefreshControl
      refreshing={otherUsersImageLoading || userPromptsLoading || otherUsersVideoLoading}
      onRefresh={() => {
        mutate(SwrConf.User.list(filterState).key);
      }}
    />
  );

  const handleSendFlowers = async () => {
    try {
      if (!userId) {
        showToast('error', 'User not found.');
        return;
      }
      if (flowerCount < 50) {
        showToast('error', 'Not enough flowers to send.');
        return;
      }

      loadingDialog.show();

      const hasGivenThumbBefore = data?.userId?.thumbsStatus !== undefined;

      await FlowersService.sendFlowers(userId, 50);
      showToast('success', 'Flowers sent successfully!');
      mutate(SwrConf.Flowers.count);
      mutate(SwrConf.User.getUserById(userId).key);
      bottomSheetRef.current?.close();

      if (!hasGivenThumbBefore) {
        await ThumbApiService.setThumbsUpAndDown({
          targetUserId: userId,
          type: true,
        });

        mutate(SwrConf.Thumb.paginate().key);
        console.log('Thumb sent after flower for first time');
      }
    } catch (error) {
      console.error('Error sending flowers:', error);
      showToast('error', 'Failed to send flowers.');
    } finally {
      loadingDialog.hide();
    }
  };

  const fetchLocationDetails = async (latitude: number, longitude: number) => {
    loadingDialog.show();
    try {
      const locationDetails = await GoogleMapsServices.getLocationDetails({
        latitude,
        longitude,
      });
      setLocationAddress(locationDetails);
    } catch (error) {
      console.error('Error fetching location details:', error);
      setLocationAddress(null);
    } finally {
      loadingDialog.hide();
    }
  };

  const handleDelete = async (targetUserId: string) => {
    try {
      if (ConnectionsData?.data.some(item => item._id === targetUserId)) {
        await ThumbApiService.setThumbsUpAndDown({
          targetUserId,
          type: false,
        });
        const updatedConnections = ConnectionsData?.data.filter(
          connection => connection._id !== targetUserId,
        );
        mutate(SwrConf.Connections.get.key, { data: updatedConnections }, false);
      }
      if (
        singleUser?.userId?.thumbsStatus !== undefined ||
        data?.userId?.thumbsStatus !== undefined
      ) {
        const response = await ThumbApiService.removeConnection(targetUserId);
        if (response.message) {
          showToast('success', response.message);
          console.log('Connection removed:', response.message);

          mutate(
            SwrConf.Thumb.paginate().key,
            async (currentThumbs: any) => {
              return {
                ...currentThumbs,
                data: currentThumbs.data.filter(
                  (connection: any) =>
                    connection.targetUserId._id !== targetUserId,
                ),
              };
            },
            false,
          );
          mutate(SwrConf.SentRequests.list.key());
        }
      }
    } catch (error) {
      console.error(
        `Error deleting connection for targetUserId ${targetUserId}:`,
        error,
      );
      showToast('error', 'Failed to delete connection.');
    }
  };

  const handleBlockUser = async () => {
    const targetUserId = singleUser?.userId?._id || data?.userId?._id;

    if (!targetUserId) {
      showToast('error', 'User not found.');
      return;
    }

    try {
      loadingDialog.show();
      await BlockApiService.blockUser(targetUserId);
      mutate(
        SwrConf.Thumb.paginate().key,
        (currentThumbs) => {
          if (currentThumbs && currentThumbs.data) {
            return {
              ...currentThumbs,
              data: currentThumbs.data.filter(
                (connection: IPassedConnection) => connection.targetUserId._id !== targetUserId,
              ),
            };
          }
          return currentThumbs;
        },
        true,
      );

      mutate(
        SwrConf.SentRequests.list.key(),
        (currentData) => {
          if (Array.isArray(currentData)) {
            return currentData.filter(
              (request) => request._id !== targetUserId,
            );
          }
          return currentData;
        },
        false,
      );

      mutate(SwrConf.Connections.get.key);
      mutate(SwrConf.Likes.likedByMe.key);
      mutate(SwrConf.Likes.likedMe.key);

      showToast('success', 'User blocked successfully');

      if (singleUser) {
        navigation.goBack();
      } else {
        swiperRef?.current?.swipeTop();
      }
    } catch (error) {
      console.error('Failed to block user:', error);
      showToast('error', 'Failed to block user');
      mutate(SwrConf.Thumb.paginate().key);
      mutate(SwrConf.SentRequests.list.key());
    } finally {
      loadingDialog.hide();
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  useEffect(() => {
    if (!singleUser) {
      if (data) {
        const latitude =
          data.coordinates?.latitude || data.userId?.coordinates?.latitude;
        const longitude =
          data.coordinates?.longitude || data.userId?.coordinates?.longitude;
        if (latitude && longitude) {
          fetchLocationDetails(latitude, longitude);
        }
      }
    } else if (singleUser) {
      setIsLiked(singleUser.isLike ?? singleUser.userId.isLike);
      const latitude =
        singleUser.coordinates?.latitude ||
        singleUser.userId.coordinates?.latitude;
      const longitude =
        singleUser.coordinates?.longitude ||
        singleUser.userId.coordinates?.longitude;
      if (latitude && longitude) {
        fetchLocationDetails(latitude, longitude);
      }
    }
  }, [singleUser, data]);

  useFocusEffect(
    useCallback(() => {
      mutate(SwrConf.Flowers.count);
    }, []),
  );

  useEffect(() => {
    if (singleUserId) {
      (async () => {
        try {
          setSingleUserIsLoading(true);
          const response = await UserServices.getUserById(singleUserId);
          if (response) {
            setSingleUser(response);
          }
        } catch (error) {
          throw error;
        } finally {
          setSingleUserIsLoading(false);
        }
      })();
    }
  }, [singleUserId]);

  return singleUserIsLoading ? (
    <ThemedSafeArea lightColor={theme.colors.background}>
      <ThemedScrollView>
        <ThemedView style={styles.loaderContainer}>
          <ThemedText style={styles.loadingText}>Loading user...</ThemedText>
          <LottieView
            source={profileGradient}
            autoPlay
            loop
            style={styles.lottieAnimation}
          />
        </ThemedView>
      </ThemedScrollView>
    </ThemedSafeArea>
  ) : (
    <TouchableWithoutFeedback>
      <Animated.ScrollView
        bounces={false}
        ref={scrollRef}
        scrollEventThrottle={16}
        refreshControl={refreshControl}>
        {singleUser && (
          <ThemedView style={styles.backButtonContainer}>
            <BackButton onPress={handleBack} />
          </ThemedView>
        )}
        <ThemedView style={{ height: IMG_HEIGHT }}>
          <TouchableWithoutFeedback>
            <Swiper
              style={styles.swiperContainer}
              dotColor={theme.colors.text}
              dotStyle={styles.sliderDots}
              activeDotColor={theme.colors.text}
              activeDotStyle={styles.activeSliderDots}
              paginationStyle={[
                styles.swiperPagination,
                { backgroundColor: theme.colors.neutralLight },
              ]}>
              <TouchableWithoutFeedback>
                <Animated.Image
                  source={
                    singleUser?.userId.profilePictures?.secure_url ||
                      data?.userId.profilePictures?.secure_url
                      ? {
                        uri: singleUser?.userId.profilePictures?.secure_url
                          ? singleUser?.userId.profilePictures?.secure_url
                          : data?.userId.profilePictures?.secure_url,
                      }
                      : DummyProfileIcon
                  }
                  style={[styles.profileImage, imageAnimatedStyle]}
                />
              </TouchableWithoutFeedback>
            </Swiper>
          </TouchableWithoutFeedback>
        </ThemedView>
        <TouchableWithoutFeedback>
          <ThemedView
            lightColor={theme.colors.neutralLight}
            style={styles.container}>
            <ThemedView style={styles.innerContainer}>
              <ThemedView style={[styles.heartContainer]}>
                <TouchableOpacity
                  style={[
                    styles.circle,
                    { backgroundColor: theme.colors.lightGrey },
                  ]}
                  onPress={handleLike}>
                  <Icon
                    source={isLiked ? ProfileActiveHeartIcon : ProfileHeartIcon}
                    size={ICON_SIZE}
                  />
                </TouchableOpacity>
              </ThemedView>
              <ThemedView>
                <ThemedText
                  lightColor={theme.colors.text}
                  style={[styles.profileDetails]}>
                  {singleUser
                    ? singleUser.userId.firstName
                    : data?.userId.firstName}{' '}
                  {singleUser
                    ? singleUser.userId.lastName
                    : data?.userId.lastName}
                  ,{' '}
                  {calculateAge(
                    singleUser
                      ? singleUser.userId.dateOfBirth
                      : data?.userId.dateOfBirth,
                  )}
                </ThemedText>
                <ThemedView style={styles.locationContainer}>
                  <ThemedText
                    lightColor={theme.colors.text}
                    style={styles.locationText}>
                    {locationAddress && locationAddress}
                  </ThemedText>
                  <DistanceBadge
                    distance={
                      singleUser
                        ? singleUser.distance || singleUser.userId.distance
                        : data?.distance || data?.userId?.distance
                    }
                  />
                </ThemedView>
              </ThemedView>
              {data?.userId.entertainId &&
                data?.userId.entertainId.length !== 0 && (
                  <EntertainingBadge
                    venue={data?.userId.entertainId[0].venue}
                    address={data?.userId.entertainId[0].address}
                    landmark={data?.userId.entertainId[0].landmark}
                    startTime={new Date(data?.userId.entertainId[0].startTime)}
                    endTime={new Date(data?.userId.entertainId[0].endTime)}
                  />
                )}
              <ThemedView style={styles.iconsContainer}>
                {/* Thumbs Down */}
                <TouchableOpacity
                  style={[
                    styles.circle,
                    {
                      backgroundColor: theme.colors.neutralLight,
                      opacity:
                        singleUser?.userId?.thumbsStatus === false ||
                          data?.userId?.thumbsStatus === false
                          ? 0.5
                          : 1,
                    },
                  ]}
                  disabled={
                    singleUser?.userId?.thumbsStatus === false ||
                    data?.userId?.thumbsStatus === false
                  }
                  onPress={() => {
                    if (!singleUser) swiperRef?.current?.swipeLeft();
                    handleThumbPress(false);
                  }}>
                  <Icon source={ThumbsDownIcon} size={ICON_SIZE} />
                </TouchableOpacity>
                {/* Confused & Flower Icons */}
                <ThemedView style={styles.iconsGap}>
                  <TouchableOpacity
                    style={[
                      styles.circle,
                      { backgroundColor: theme.colors.neutralLight },
                    ]}
                    onPress={async () => {
                      onSwipeType?.('confused');
                      const targetUserId =
                        singleUser?.userId?._id || data?.userId?._id;

                      if (targetUserId) {
                        try {
                          const response = await LikeApiService.markNotSure(
                            targetUserId,
                          );
                          console.log('Marked as Not Sure:', response);
                        } catch (error) {
                          console.error('Failed to mark as not sure:', error);
                        }
                      }

                      if (singleUser) {
                        handleDelete(singleUser.userId._id);
                        handleBack();
                      } else {
                        swiperRef?.current?.swipeTop();
                      }
                    }}>
                    <Icon source={ConfusedIcon} size={ICON_SIZE} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.circle,
                      { backgroundColor: theme.colors.neutralLight },
                    ]}
                    onPress={() => {
                      bottomSheetRef.current?.open();
                    }}>
                    <Icon source={FlowerIcon} size={ICON_SIZE + 12} />
                  </TouchableOpacity>
                  <RBSheet
                    ref={bottomSheetRef}
                    closeOnPressMask={true}
                    customStyles={{
                      container: {
                        borderTopLeftRadius: 30,
                        borderTopRightRadius: 30,
                      },
                    }}>
                    <ThemedView style={styles.modalContent}>
                      <ThemedView style={styles.modalContainer}>
                        <Image source={FlowerIcon} style={styles.flowerImage} />
                        <ThemedView style={styles.content}>
                          <ThemedText style={styles.otherContent} lightColor={theme.colors.neutralDark}>
                            {flowerCount < 50
                              ? 'Not enough flowers to send. Buy some flowers first.'
                              : `Send 50 flowers to ${singleUser?.userId.firstName || data?.userId.firstName} ${singleUser?.userId.lastName || data?.userId.lastName}`}
                          </ThemedText>
                        </ThemedView>
                      </ThemedView>
                      <CustomButton
                        title={flowerCount < 50 ? 'Buy Flowers' : 'Send Flower'}
                        onPress={() => {
                          bottomSheetRef.current?.close();
                          if (flowerCount < 50) {
                            navigation.navigate('Flowers', { fromScreen: fromScreen || 'Home' });
                          } else {
                            handleSendFlowers();
                          }
                        }}
                      />
                    </ThemedView>
                  </RBSheet>
                </ThemedView>
                {/* Thumbs Up */}
                <TouchableOpacity
                  style={[
                    styles.circle,
                    {
                      backgroundColor: theme.colors.neutralLight,
                      opacity:
                        singleUser?.userId?.thumbsStatus === true ||
                          data?.userId?.thumbsStatus === true
                          ? 0.5
                          : 1,
                    },
                  ]}
                  disabled={
                    singleUser?.userId?.thumbsStatus === true ||
                    data?.userId?.thumbsStatus === true
                  }
                  onPress={() => {
                    if (!singleUser) swiperRef?.current?.swipeRight();
                    handleThumbPress(true);
                  }}>
                  <Icon source={ThumbsUpIcon} size={ICON_SIZE} />
                </TouchableOpacity>
              </ThemedView>
              {(singleUser?.userId.about || data?.userId.about) && (
                <ThemedView>
                  <ThemedText
                    lightColor={theme.colors.grey}
                    style={styles.sectionTitle}>
                    {t('profile.about.title')}
                  </ThemedText>
                  <ThemedText
                    lightColor={theme.colors.text}
                    style={styles.sectionText}>
                    {singleUser?.userId.about || data?.userId.about}
                  </ThemedText>
                </ThemedView>
              )}
              {UserPrompts?.data && UserPrompts.data.length > 0 && (
                <>
                  <ThemedText
                    lightColor={theme.colors.grey}
                    style={styles.sectionTitle}>
                    {t('profile.prompts.title')}
                  </ThemedText>
                  <FlatList
                    data={UserPrompts.data}
                    scrollEnabled={false}
                    keyExtractor={item => item._id}
                    contentContainerStyle={styles.promptContentContainer}
                    renderItem={({ item }) => (
                      <ThemedView key={item._id} style={styles.promptContainer}>
                        <ThemedText
                          lightColor={theme.colors.neutralDark}
                          style={styles.promptQuestion}>
                          {item?.promptId?.prompt}
                        </ThemedText>
                        <ThemedText
                          lightColor={theme.colors.neutralDark}
                          style={styles.promptAnswer}>
                          {item.answer}
                        </ThemedText>
                      </ThemedView>
                    )}
                  />
                </>
              )}
            </ThemedView>
            <ThemedView>
              {UserImages && UserImages.data && UserImages.data.length > 0 && (
                <ThemedText
                  style={[styles.sectionTitle, styles.imageContainer]}
                  lightColor={theme.colors.grey}>
                  {`${t('profile.more_from')} ${singleUser?.userId.firstName
                      ? singleUser?.userId.firstName
                      : data?.userId.firstName
                    } ${singleUser?.userId.lastName
                      ? singleUser?.userId.lastName
                      : data?.userId.lastName
                    }`}
                </ThemedText>
              )}
              {UserImages && UserImages.data.length !== 0 && (
                <ImageGrid images={UserImages.data} />
              )}
            </ThemedView>
            <ThemedView>
              {UserVideos && UserVideos.data && UserVideos.data.length > 0 && (
                <ThemedText
                  style={[styles.sectionTitle, styles.imageContainer]}
                  lightColor={theme.colors.grey}>
                  {`Videos from ${singleUser?.userId.firstName
                      ? singleUser?.userId.firstName
                      : data?.userId.firstName
                    } ${singleUser?.userId.lastName
                      ? singleUser?.userId.lastName
                      : data?.userId.lastName
                    }`}
                </ThemedText>
              )}
              {UserVideos && UserVideos.data.length !== 0 && (
                <VideoGrid videos={UserVideos.data} />
              )}
            </ThemedView>
            <ThemedView style={styles.buttonContainer}>
              <CustomButton
                title={t('profile.block_account')}
                onPress={() => setBlockModalVisible(true)}
              />
              <CustomModal
                visible={blockModalVisible}
                setVisible={setBlockModalVisible}
                title={t('profile.confirm_block')}
                onSubmit={async () => {
                  setBlockModalVisible(false);
                  await handleBlockUser();
                }}
              />
              <TouchableOpacity style={styles.reportContainer}>
                <ThemedText
                  lightColor={theme.colors.neutralDark}
                  style={styles.reportButton}
                  onPress={() => {
                    navigation.navigate('HomeLayout', {
                      screen: 'ReportAccount',
                      params: {
                        userId: singleUser?.userId._id ? singleUser?.userId._id : data?.userId._id,
                      },
                    });
                  }}>
                  {t('profile.report_account')}
                </ThemedText>
                <AuthFooter
                  footerText=""
                  linkText=""
                  handleOnPress={() => null}
                />
              </TouchableOpacity>
            </ThemedView>
          </ThemedView>
        </TouchableWithoutFeedback>
      </Animated.ScrollView>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  swiperContainer: {
    height: IMG_HEIGHT,
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  swiperPagination: {
    position: 'absolute',
    zIndex: 998,
    bottom: 0,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingVertical: 6,
  },
  sliderDots: {
    height: 8,
  },
  activeSliderDots: {
    height: 10,
    width: 10,
    borderRadius: 100,
  },
  container: {
    flex: 1,
    position: 'relative',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -30,
    gap: 24,
    paddingBottom: 24,
  },
  innerContainer: {
    width: '90%',
    margin: 'auto',
    marginTop: 40,
    gap: 24,
  },
  heartContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: -76,
    position: 'absolute',
    width: '92%',
  },
  circle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    // elevation: 2,
  },
  modalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  flowerImage: {
    width: 100,
    height: 100,
    marginLeft: -11,
  },
  content: {
    alignItems: 'flex-start',
    maxWidth: '75%',
  },
  otherContent: {
    fontSize: 14,
    fontFamily: 'Poppins-medium',
  },
  modalContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  profileDetails: {
    fontSize: 24.8,
    fontFamily: 'Poppins-SemiBold',
  },
  locationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  locationText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    textTransform: 'uppercase',
    width: '70%',
  },
  iconsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  iconsGap: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
  },
  imageContainer: {
    width: '90%',
    margin: 'auto',
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
  },
  promptContentContainer: {
    gap: 16,
  },
  promptContainer: {
    gap: 4,
  },
  promptQuestion: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    lineHeight: 20,
  },
  promptAnswer: {
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
  },
  buttonContainer: {
    width: '90%',
    margin: 'auto',
    gap: 24,
    marginVertical: 12,
  },
  reportContainer: {
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 30 : 0,
  },
  reportButton: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    textAlign: 'center',
    overflow: 'hidden',
    textDecorationLine: 'underline',
  },
  backButtonContainer: {
    position: 'absolute',
    top: 72,
    left: 20,
    zIndex: 10,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 20,
    fontFamily: 'Poppins-Medium',
  },
  lottieAnimation: {
    width: '100%',
    height: 360,
  },
});

export default UserProfile;