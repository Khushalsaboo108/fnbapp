import React, {useEffect, useRef, useState} from 'react';
import {StyleSheet, Image} from 'react-native';
import ThemedView from './themed/ThemedView';
import ThemedText from './themed/ThemedText';
import {useAppTheme} from '../contexts/ThemeContext';
import MapView, {LatLng, Marker, Callout, Region} from 'react-native-maps';
import {defaultMapStyle} from '../assets/styles/map-style';
// import {showUserOnMap} from '../utils/functions';
import useSWR from 'swr';
import {SwrConf} from '../configs/swr-fetcher';
import {
  IGetOtherEntertainingEvent,
  TGetOtherEventData,
} from '../types/entertaining-api.type';
import {ICurrentUserResponse} from '../types/user-api.type';
import {DummyProfileIcon} from '../assets/images';

const AroundMe = ({
  entertainerData,
  setScrollEnabled,
  currentLocation,
  isLocationEnabled,
}: {
  entertainerData: IGetOtherEntertainingEvent | undefined;
  setScrollEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  currentLocation: LatLng | null;
  isLocationEnabled: boolean;
}) => {
  const {theme} = useAppTheme();
  const mapRef = useRef<MapView>(null);
  const [mapRegion, setMapRegion] = useState<Region | null>(null);

  const {data: User} = useSWR<ICurrentUserResponse>(
    SwrConf.User.profile.key,
    SwrConf.User.profile.fetcher,
    SwrConf.User.profile.config,
  );

  // useEffect(() => {
  //   if (currentLocation && isLocationEnabled) {
  //     showUserOnMap(mapRef, currentLocation);
  //   }
  // }, [currentLocation, isLocationEnabled]);

  useEffect(() => {
    if (
      entertainerData?.data &&
      entertainerData.data.length > 0 &&
      mapRef.current
    ) {
      const entertainerCoordinates = entertainerData.data.map(
        e => e.coordinates,
      );
      // const allCoordinates =
      //   currentLocation && isLocationEnabled
      //     ? [...entertainerCoordinates, currentLocation]
      //     : entertainerCoordinates;

      if (entertainerCoordinates.length > 0) {
        mapRef.current?.fitToCoordinates(entertainerCoordinates, {
          edgePadding: {top: 150, right: 150, bottom: 150, left: 150},
          animated: true,
        });
      }
    }
    // else if (currentLocation && isLocationEnabled) {
    //   setMapRegion({
    //     ...currentLocation,
    //     latitudeDelta: 0.5,
    //     longitudeDelta: 0.5,
    //   });
    // }
  }, [entertainerData, currentLocation, isLocationEnabled]);

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.text}>
        <ThemedText
          style={styles.heading}
          lightColor={theme.colors.neutralDark}>
          Around me
        </ThemedText>
        <ThemedText
          style={styles.subHeading}
          lightColor={theme.colors.neutralDark}>
          You can see people around you
        </ThemedText>
      </ThemedView>
      <ThemedView style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={styles.mapStyle}
          customMapStyle={defaultMapStyle}
          showsUserLocation={false}
          showsMyLocationButton={false}
          zoomEnabled={true}
          scrollEnabled={true}
          onTouchStart={() => setScrollEnabled(false)}
          onTouchEnd={() => setScrollEnabled(true)}
          initialRegion={mapRegion || undefined}
          minZoomLevel={3}
          maxZoomLevel={18}>
          {entertainerData &&
            entertainerData.data.map((entertainer: TGetOtherEventData) => (
              <Marker
                key={entertainer._id}
                coordinate={entertainer.coordinates}>
                <ThemedView style={styles.customMarker}>
                  <Image
                    source={
                      entertainer.userId.profilePictures?.secure_url
                        ? {uri: entertainer.userId.profilePictures.secure_url}
                        : DummyProfileIcon
                    }
                    style={[
                      styles.profileImage,
                      {borderColor: theme.colors.secondary},
                    ]}
                  />
                </ThemedView>
              </Marker>
            ))}
        </MapView>
      </ThemedView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  text: {
    gap: 4,
  },
  heading: {
    fontSize: 20,
    fontFamily: 'Poppins-SemiBold',
  },
  subHeading: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
  },
  mapContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 24,
    overflow: 'hidden',
  },
  mapStyle: {
    ...StyleSheet.absoluteFillObject,
  },
  customMarker: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 64,
    height: 76,
  },
  profileImage: {
    width: 64,
    height: 64,
    borderRadius: 100,
    borderWidth: 2,
  },
});

export default AroundMe;
