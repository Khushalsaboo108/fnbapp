import React, {useEffect, useState} from 'react';
import {ImageBackground, StyleSheet} from 'react-native';
import ThemedText from './themed/ThemedText';
import ThemedView from './themed/ThemedView';
import DistanceBadge from './profile/DistanceBadge';
import EntertainingBadge from './profile/EntertainingBadge';
import {calculateAge} from '../utils/functions';
import LinearGradient from 'react-native-linear-gradient';
import {TouchableOpacity} from 'react-native-gesture-handler';
import {useAppTheme} from '../contexts/ThemeContext';
import {TGetOtherEventData} from '../types/entertaining-api.type';
import {LatLng} from 'react-native-maps';
import {GoogleMapsServices} from '../services/google-maps-api.service';
import {
  NavigationProp,
  ParamListBase,
  useNavigation,
} from '@react-navigation/native';
import { DummyProfileIcon } from '../assets/images';

const EntertainerProfile = ({
  entertainerData,
}: {
  entertainerData: TGetOtherEventData;
}) => {
  const {theme} = useAppTheme();
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [locationAddress, setLocationAddress] = useState<string | null>(null);

  useEffect(() => {
    if (entertainerData) {
      (async (coordinates: LatLng) => {
        try {
          setLocationAddress(
            await GoogleMapsServices.getLocationDetails(coordinates),
          );
        } catch (error) {
          throw error;
        }
      })(entertainerData.coordinates);
    }
  }, [entertainerData]);

  return (
    <ThemedView style={styles.profileCard}>
      <TouchableOpacity
        onPress={() => {
          if (entertainerData.userId._id) {
            navigation.navigate('EntertainingNowLayout', {
              screen: 'SingleUser',
              params: {
                userId: entertainerData.userId._id,
                fromScreen: 'EntertainingNow'
              }
            });
          }
        }}>
        <ThemedView>
          <ImageBackground
            source={
              entertainerData.userId.profilePictures?.secure_url
                ? { uri: entertainerData.userId.profilePictures?.secure_url }
                : DummyProfileIcon
            }
            resizeMode="cover"
            style={styles.profilecardBackground}
            imageStyle={styles.profileCardBackImage}>
            <LinearGradient
              colors={theme.colors.secondaryGradient!}
              style={[
                styles.overlay,
                {backgroundColor: theme.colors.overlayDark},
              ]}>
              <ThemedView style={styles.profileCardOverlay}>
                <DistanceBadge
                  style={styles.distanceKm}
                  distance={entertainerData.distance}
                />
                <ThemedText
                  lightColor={theme.colors.neutralLight}
                  style={styles.profileCardUsername}>
                  {entertainerData.userId.firstName}{' '}
                  {entertainerData.userId.lastName},{' '}
                  {calculateAge(entertainerData.userId.dateOfBirth)}
                </ThemedText>
                {locationAddress && (
                  <ThemedText
                    lightColor={theme.colors.neutralLight}
                    style={styles.profileCardPlace}>
                    {locationAddress}
                  </ThemedText>
                )}
              </ThemedView>
            </LinearGradient>
          </ImageBackground>
        </ThemedView>
      </TouchableOpacity>
      <ThemedView
        style={styles.profileDetail}
        lightColor={theme.colors.neutralLight}>
        <ThemedView style={styles.profileDetailPlace}>
          <EntertainingBadge
            venue={entertainerData.venue}
            address={entertainerData.address}
            startTime={entertainerData.startTime}
            endTime={entertainerData.endTime}
            landmark={entertainerData.landmark}
          />
        </ThemedView>

        {entertainerData.userId.about && (
          <ThemedView style={styles.gap}>
            <ThemedText
              style={styles.profileDetailAboutText}
              lightColor={theme.colors.grey}>
              About
            </ThemedText>
            <ThemedText
              style={styles.profileDetailAboutText}
              lightColor={theme.colors.neutralDark}>
              {entertainerData.userId.about}
            </ThemedText>
          </ThemedView>
        )}
      </ThemedView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  overlay: {
    padding: 8,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    flex: 1,
    justifyContent: 'space-between',
  },
  profilecardBackground: {
    height: 300,
  },
  profileCardBackImage: {
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  profileCardOverlay: {
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  distanceKm: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  profileCard: {
    width: '100%',
    flex: 1,
  },
  profileCardUsername: {
    fontSize: 32,
    fontFamily: 'Poppins-SemiBold',
  },
  profileCardPlace: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    textTransform: 'uppercase',
    marginBottom: 14,
    opacity: 0.7,
  },
  profileDetail: {
    flexDirection: 'column',
    gap: 24,
    padding: 24,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  profileDetailPlace: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  gap: {gap: 8},
  profileDetailAboutText: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
  },
});

export default EntertainerProfile;