import React, {useEffect, useRef, useState} from 'react';
import ThemedView from './themed/ThemedView';
import ThemedText from './themed/ThemedText';
import {
  Dimensions,
  Image,
  ImageBackground,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import {useAppTheme} from '../contexts/ThemeContext';
import LinearGradient from 'react-native-linear-gradient';
import RBSheet from 'react-native-raw-bottom-sheet';
import {
  CloseIconSmall,
  DummyProfileIcon,
  FlowerIcon,
  YellowFlowerIcon,
} from '../assets/images';
import {Badge} from 'react-native-paper';
import {GoogleMapsServices} from '../services/google-maps-api.service';
import {LatLng} from 'react-native-maps';
import {TMatchedUser} from '../types/thumb-api.type';
import {
  NavigationProp,
  ParamListBase,
  useRoute,
} from '@react-navigation/native';
import {showToast} from '../utils/functions';
import useSWR, {mutate} from 'swr';
import {SwrConf} from '../configs/swr-fetcher';
import {FlowersService} from '../services/flowers-api.service';
import {useLoadingDialog} from '../contexts/LoadingContext';
import CustomButton from './common/Button';

const {width} = Dimensions.get('window');
const ASPECT_RATIO = 1.3;

interface MatchesCardProps {
  data: TMatchedUser;
  name: string;
  userId: string;
  handleDelete: (likeId: string) => void;
  hideDeleteIcon?: boolean;
  hideFlowerIcon?: boolean;
  showCancelRequest?: boolean;
  handleCancelRequest?: (userId: string) => void;
  age: string;
  coordinates: string | LatLng;
  handlePurchase?: () => Promise<void>;
  navigation: NavigationProp<ParamListBase>;
  style?: object;
}
const parseCoordinates = (coordinates: string): LatLng | null => {
  const [latitude, longitude] = coordinates.split(',').map(parseFloat);
  return isNaN(latitude) || isNaN(longitude) ? null : {latitude, longitude};
};

const MatchesCard: React.FC<MatchesCardProps> = ({
  data,
  name,
  userId,
  handleDelete,
  hideDeleteIcon = false,
  hideFlowerIcon = false,
  showCancelRequest = false,
  handleCancelRequest,
  age,
  coordinates,
  handlePurchase,
  navigation,
  style,
}) => {
  const {theme} = useAppTheme();
  const bottomSheetRef = useRef<any>(null);
  const loadingDialog = useLoadingDialog();

  const route = useRoute();
  const currentScreen = route.name;

  const [location, setLocation] = useState<string>('');
  const latLng =
    typeof coordinates === 'string'
      ? parseCoordinates(coordinates)
      : coordinates;

  const {data: totalFlowers, error} = useSWR(
    SwrConf.Flowers.count,
    FlowersService.getFlowersCount,
  );
  const flowerCount = totalFlowers?.totalFlowers ?? 0;
  if (error) {
    console.error('Error fetching total flowers:', error);
  }

  const handleSendFlowersOnly = async () => {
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

      await FlowersService.sendFlowers(userId, 50);
      showToast('success', 'Flowers sent successfully!');
      mutate(SwrConf.Flowers.count);
      mutate(SwrConf.User.getUserById(userId).key);
      bottomSheetRef.current?.close();
    } catch (error) {
      console.error('Error sending flowers:', error);
      showToast('error', 'Failed to send flowers.');
    } finally {
      loadingDialog.hide();
    }
  };

  useEffect(() => {
    const fetchLocation = async () => {
      if (!latLng) {
        return;
      }
      try {
        const locationDetails = await GoogleMapsServices.getLocationDetails(
          latLng,
          true,
        );
        setLocation(locationDetails);
      } catch (error) {
        console.error('Error fetching location:', error);
      }
    };
    fetchLocation();
  }, [latLng]);

  return (
    <ThemedView>
      <TouchableOpacity
        onPress={() => {
          if (userId) {
            navigation.navigate('MatchesLayout', {
              screen: 'SingleUserFromMatches',
              params: {
                userId,
                fromScreen: currentScreen,
              }
            });
          }
        }}>
        <ThemedView
          style={[
            styles.cardContainer,
            {borderColor: theme.colors.secondary},
            style,
          ]}>
          <ImageBackground
            source={
              data?.profilePictures?.secure_url
                ? {uri: data.profilePictures.secure_url}
                : DummyProfileIcon
            }
            style={styles.cardBackground}>
            <LinearGradient
              colors={theme.colors.secondaryGradient!}
              style={styles.overlay}>
              <ThemedView>
                <ThemedView style={styles.username}>
                  <ThemedText
                    lightColor={theme.colors.neutralLight}
                    style={styles.usernameText}>
                    {name}, {age}
                  </ThemedText>
                  <Badge
                    style={[
                      styles.badge,
                      {backgroundColor: theme.colors.success},
                    ]}
                    size={8}
                  />
                </ThemedView>
                <ThemedText
                  lightColor={theme.colors.neutralLight}
                  style={styles.placeCity}>
                  {location}
                </ThemedText>
              </ThemedView>
              <ThemedView
                lightColor={theme.colors.overlay}
                style={styles.cardIcons}>
                {showCancelRequest ? (
                  <TouchableOpacity
                    style={styles.iconContainer}
                    onPress={() => handleCancelRequest?.(data?._id)}>
                    <ThemedText
                      lightColor={theme.colors.neutralLight}
                      style={styles.cancelRequestText}>
                      Cancel Request
                    </ThemedText>
                  </TouchableOpacity>
                ) : (
                  !hideDeleteIcon && (
                    <TouchableOpacity
                      style={styles.iconContainer}
                      onPress={() => handleDelete(data?._id)}>
                      <Image
                        style={styles.closeIcon}
                        source={CloseIconSmall}
                      />
                    </TouchableOpacity>
                  )
                )}

                {(showCancelRequest || (!hideFlowerIcon && !hideDeleteIcon)) && (
                  <ThemedView
                    lightColor={theme.colors.neutralLight}
                    style={styles.divider}
                  />
                )}
                {!hideFlowerIcon && (
                  <TouchableOpacity
                    style={styles.iconContainer}
                    onPress={() => bottomSheetRef.current?.open()}>
                    <ThemedView style={styles.iconContainer}>
                      <Image
                        style={styles.yellowIcon}
                        source={YellowFlowerIcon}
                      />
                    </ThemedView>
                  </TouchableOpacity>
                )}
              </ThemedView>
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
                          : `Send 50 flowers to ${data?.firstName ?? ''} ${
                              data?.lastName ?? ''
                            }`}
                      </ThemedText>
                    </ThemedView>
                  </ThemedView>
                  <CustomButton
                    title={flowerCount < 50 ? 'Buy Flowers' : 'Send Flower'}
                    onPress={() => {
                      bottomSheetRef.current?.close();
                      if (flowerCount < 50) {
                        navigation.navigate('Flowers', { fromScreen: currentScreen });
                      } else {
                        handleSendFlowersOnly();
                      }
                    }}
                  />
                </ThemedView>
              </RBSheet>
            </LinearGradient>
          </ImageBackground>
        </ThemedView>
      </TouchableOpacity>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 15,
    overflow: 'hidden',
    borderWidth: 5,
    aspectRatio: 1 / ASPECT_RATIO,
  },
  cardBackground: {
    flex: 1,
    justifyContent: 'center',
  },
  overlay: {
    borderBottomStartRadius: 10,
    borderBottomEndRadius: 15,
    flex: 1,
    justifyContent: 'flex-end',
    gap: 8,
  },
  username: {
    flexDirection: 'row',
    gap: 6,
    marginHorizontal: 'auto',
  },
  badge: {
    marginVertical: 'auto',
  },
  usernameText: {
    fontFamily: 'Poppins-Bold',
    fontSize: 18,
    marginTop: 4,
    lineHeight: 20,
  },
  placeCity: {
    fontFamily: 'Poppins-Medium',
    letterSpacing: 2,
    lineHeight: 14,
    fontSize: 11,
    textTransform: 'uppercase',
    margin: 'auto',
  },
  cardIcons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 5,
    margin: 'auto',
  },
  closeIcon: {
    width: 20,
    height: 20,
    padding: 10,
  },
  divider: {
    height: '100%',
    width: 1,
  },
  yellowIcon: {
    width: 23,
    height: 23,
  },
  modalContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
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
  cancelRequestText: {
    fontSize: 13,
    fontFamily: 'Poppins-Medium',
    paddingHorizontal: 8,
  },
});

export default MatchesCard;