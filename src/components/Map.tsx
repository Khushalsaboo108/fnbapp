import React, {useEffect, useRef, useState} from 'react';
import {StyleSheet} from 'react-native';
import MapView, {
  Marker,
  MapPressEvent,
  MarkerDragStartEndEvent,
  LatLng,
} from 'react-native-maps';
import CustomButton from './common/Button';
import {
  CommonActions,
  NavigationProp,
  ParamListBase,
  RouteProp,
  useRoute,
} from '@react-navigation/native';
import ThemedView from './themed/ThemedView';
import ThemedSafeArea from './themed/ThemedSafeArea';
import BackButton from './buttons/BackButton';
import {defaultMapStyle} from '../assets/styles/map-style';
import GoogleSearchInput from './GoogleSearchInput';
import {LocationServices} from '../services/location-api.service';
import {HandleApiError, showUserOnMap} from '../utils/functions';

type MapScreenRouteParams = {
  fromScreen?: string;
};

const MapScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const [markerPosition, setMarkerPosition] = useState<LatLng | null>(null);
  const mapRef = useRef<MapView>(null);
  const route = useRoute<RouteProp<{Map: MapScreenRouteParams}, 'Map'>>();
  const fromScreen = route.params?.fromScreen;

  const onSubmit = async () => {
    if (!markerPosition) {
      return;
    }

    const payload = {
      type: 'Home',
      address: 'Home',
      coordinates: {
        latitude: markerPosition.latitude,
        longitude: markerPosition.longitude,
      },
    };

    try {
      const response = await LocationServices.setUserLocation(payload);

      if (response) {
        if (fromScreen === 'Home') {
          navigation.navigate('HomeLayout', {
            screen: 'Home',
            params: {refresh: Date.now()},
          });
        } else if (fromScreen === 'Filter') {
          navigation.navigate('EntertainingNowLayout', {
            screen: 'EntertainingNow',
          });
        } else {
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{name: 'UploadPhotos'}],
            }),
          );
        }
      }
    } catch (error) {
      HandleApiError(error);
    }
  };

  useEffect(() => {
    markerPosition && showUserOnMap(mapRef, markerPosition);
  }, [markerPosition]);

  return (
    <ThemedSafeArea>
      <ThemedView style={styles.container}>
        <MapView
          ref={mapRef}
          style={styles.mapStyle}
          customMapStyle={defaultMapStyle}
          showsUserLocation={false}
          showsMyLocationButton={false}
          zoomEnabled={true}
          scrollEnabled={true}
          onPress={(event: MapPressEvent) => {
            setMarkerPosition(event.nativeEvent.coordinate);
          }}>
          {markerPosition && (
            <Marker
              draggable
              coordinate={markerPosition}
              onDragEnd={(event: MarkerDragStartEndEvent) => {
                setMarkerPosition(event.nativeEvent.coordinate);
              }}
            />
          )}
        </MapView>
        <ThemedView style={styles.backButtonContainer}>
          <BackButton onPress={() => navigation.goBack()} />
        </ThemedView>
        <GoogleSearchInput
          setMarkerPosition={setMarkerPosition}
          mode={'translucent'}
          style={styles.input}
        />
        <ThemedView style={styles.buttonContainer}>
          <CustomButton
            disabled={!markerPosition}
            title={'Confirm Location'}
            onPress={onSubmit}
          />
        </ThemedView>
      </ThemedView>
    </ThemedSafeArea>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 24,
    alignItems: 'center',
  },
  mapStyle: {
    ...StyleSheet.absoluteFillObject,
  },
  input: {height: '100%'},
  backButtonContainer: {
    width: '90%',
    alignItems: 'flex-start',
    marginLeft: 35,
    marginTop: 35,
    marginHorizontal: 'auto',
  },
  buttonContainer: {
    width: '90%',
    position: 'absolute',
    marginHorizontal: 'auto',
    bottom: 72,
  },
});

export default MapScreen;
