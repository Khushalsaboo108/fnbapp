import React, {useEffect, useState} from 'react';
import {
  Platform,
  Image,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import ThemedView from '../../components/themed/ThemedView';
import ThemedScrollView from '../../components/themed/ThemedScrollView';
import CommonHeader from '../../components/common/CommonHeader';
import {useAppTheme} from '../../contexts/ThemeContext';
import FilterButton from '../../components/buttons/FilterButton';
import {NavigationProp, ParamListBase, useFocusEffect} from '@react-navigation/native';
import {LocationPointer} from '../../assets/images';
import AroundMe from '../../components/AroundMe';
import AuthFooter from '../../components/common/AuthFooter';
import useSWR, {mutate} from 'swr';
import {SwrConf} from '../../configs/swr-fetcher';
import {useLoadingDialog} from '../../contexts/LoadingContext';
import EntertainerProfile from '../../components/EntertainerProfile';
import GoLiveButton from '../../components/buttons/GoLiveButton';
import ThemedText from '../../components/themed/ThemedText';
import {GoogleMapsServices} from '../../services/google-maps-api.service';
import {LatLng} from 'react-native-maps';
import {ICurrentUserResponse} from '../../types/user-api.type';

const EntertainingNowScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const loadingDialog = useLoadingDialog();
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [locationAddress, setLocationAddress] = useState<string | null>(null);
  const [currentLocation, setCurrentLocation] = useState<LatLng | null>(null);

  const {data: User} = useSWR<ICurrentUserResponse>(
    SwrConf.User.profile.key,
    SwrConf.User.profile.fetcher,
    SwrConf.User.profile.config,
  );

  const {data: entertainerData, isLoading: entertainerDataLoading} = useSWR(
    SwrConf.Entertaining.list({page: 1, limit: 10, km: 300}).key,
    SwrConf.Entertaining.list({page: 1, limit: 10, km: 300}).fetcher,
    SwrConf.Entertaining.list({page: 1, limit: 10, km: 300}).config,
  );

  const refreshControl = (
    <RefreshControl
      refreshing={entertainerDataLoading}
      onRefresh={() => {
        mutate(SwrConf.Entertaining.list({page: 1, limit: 10, km: 20}).key);
      }}
    />
  );

  const fetchLocationDetails = async (latitude: number, longitude: number) => {
    try {
      const locationDetails = await GoogleMapsServices.getLocationDetails({
        latitude,
        longitude,
      });
      setLocationAddress(locationDetails);
    } catch (error) {
      console.error('Error fetching location details:', error);
      setLocationAddress('Location unavailable');
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      const fetchUserLocation = async () => {
        console.log('--- User Location Debug Start ---');
        console.log('Full User Data:', User);
        console.log('User Coordinates:', User?.coordinates);
        console.log('--- User Location Debug End ---');

        if (User?.coordinates) {
          const {latitude, longitude} = User.coordinates;
          setCurrentLocation({latitude, longitude});
          await fetchLocationDetails(latitude, longitude);
        } else {
          setLocationAddress('No location set');
          setCurrentLocation(null);
        }
      };

      fetchUserLocation();

      mutate(SwrConf.User.profile.key);
      mutate(SwrConf.Entertaining.list({page: 1, limit: 10, km: 300}).key);
      

      return () => {
      };
    }, [User])
  );

  useEffect(() => {
    if (entertainerDataLoading) {
      loadingDialog.show();
    } else {
      loadingDialog.hide();
    }
  }, [entertainerDataLoading, loadingDialog]);

  return (
    <ThemedView style={styles.root} lightColor={theme.colors.background}>
      <CommonHeader
        variant="extended"
        headerText="Entertaining Now"
        extraContent={
          <ThemedView style={styles.extraContent}>
            <Image
              style={styles.destIconImage}
              resizeMode="contain"
              source={LocationPointer}
            />
            <ThemedText
              style={styles.locationText}
              numberOfLines={1}
              ellipsizeMode="tail">
              {locationAddress || 'Loading location...'}
            </ThemedText>
          </ThemedView>
        }
        rightButton={
          <ThemedView style={styles.headerButtons}>
            {User && User.role === 'ENTERTAINER' && (
              <GoLiveButton onPress={() => navigation.navigate('GoLive')} />
            )}
            <FilterButton onPress={() => navigation.navigate('FilterScreen')} />
          </ThemedView>
        }
      />
      <ThemedScrollView
        refreshControl={refreshControl}
        scrollEnabled={scrollEnabled}
        lightColor={theme.colors.background}>
        <ThemedView
          style={styles.safeArea}
          lightColor={theme.colors.background}>
          <ThemedView style={styles.mapContainer}>
            <AroundMe
              entertainerData={entertainerData}
              setScrollEnabled={setScrollEnabled}
              currentLocation={currentLocation}
              isLocationEnabled={!!currentLocation}
            />
          </ThemedView>
          <ThemedView style={styles.mainContainer}>
            {entertainerData &&
              entertainerData.data.map(entertainer => (
                <EntertainerProfile
                  key={entertainer._id}
                  entertainerData={entertainer}
                />
              ))}
          </ThemedView>
          <AuthFooter footerText="" handleOnPress={() => {}} linkText="" />
        </ThemedView>
      </ThemedScrollView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  root: {flex: 1},
  safeArea: {flex: 1},
  extraContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  destIconImage: {width: 15, height: 15},
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 20,
  },
  mapContainer: {width: '90%', marginHorizontal: 'auto', marginTop: 10},
  mainContainer: {
    width: '90%',
    marginHorizontal: 'auto',
    gap: 24,
    marginTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 80 : 0,
  },
  locationText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    flex: 1,
    overflow: 'hidden',
  },
});

export default EntertainingNowScreen;