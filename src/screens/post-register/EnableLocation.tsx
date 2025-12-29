import React, {useState} from 'react';
import {Image, Platform, StyleSheet} from 'react-native';
import {useTranslation} from 'react-i18next';
import CustomButton from '../../components/common/Button';
import AuthHeader from '../../components/common/AuthHeader';
import AuthFooter from '../../components/common/AuthFooter';
import ThemedView from '../../components/themed/ThemedView';
import ThemedSafeArea from '../../components/themed/ThemedSafeArea';
import {useAppTheme} from '../../contexts/ThemeContext';
import {
  CommonActions,
  NavigationProp,
  ParamListBase,
} from '@react-navigation/native';
import ThemedScrollView from '../../components/themed/ThemedScrollView';
import {
  HandleApiError,
  requestLocationPermissionAndroid,
  requestLocationPermissionIos,
  showToast,
} from '../../utils/functions';
import {LocationServices} from '../../services/location-api.service';
import {LocationImage} from '../../assets/images';
import LocationModal from '../../components/common/LocationModal';
import {mutate} from 'swr';
import {SwrConf} from '../../configs/swr-fetcher';

const EnableLocationScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('location');
  const [showPrompt, setShowPrompt] = useState(false);

  const handleLocationPermission = async () => {
    const locationRequest =
      Platform.OS === 'ios'
        ? await requestLocationPermissionIos(false)
        : await requestLocationPermissionAndroid(false);

    if (locationRequest) {
      try {
        const response = await LocationServices.setUserLocation({
          type: 'Home',
          address: 'Home',
          coordinates: {
            latitude: locationRequest.latitude,
            longitude: locationRequest.longitude,
          },
        });

        // console.log('--- Location API Response ---');
        // console.log('setUserLocation Response:', response);
        // console.log('--- Location API Response End ---');

        if (response) {
          mutate(SwrConf.User.profile.key);
          
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{name: 'UploadPhotos'}],
            }),
          );
        }
        showToast('success', 'Successfully fetched location');
      } catch (error) {
        HandleApiError(error);
      }
    } else {
      setShowPrompt(true);
    }
  };

  return (
    <ThemedScrollView lightColor={theme.colors.background}>
      <LocationModal
        visible={showPrompt}
        onDismiss={() => setShowPrompt(false)}
        onCancel={() => showToast('error', 'Please select location manually.')}
      />
      <ThemedSafeArea style={styles.safeArea}>
        <ThemedView style={styles.container}>
          <Image
            source={LocationImage}
            style={styles.image}
            resizeMode="contain"
          />
          <AuthHeader
            title={t('enableLocation')}
            subTitle={t('shareLocation')}
          />
          <ThemedView style={styles.locationPermission}>
            <CustomButton
              title={t('allowLocationAccess')}
              onPress={handleLocationPermission}
            />
            <AuthFooter
              footerText=""
              linkText={t('enterLocationManually')}
              handleOnPress={() => navigation.navigate('Map')}
            />
          </ThemedView>
        </ThemedView>
      </ThemedSafeArea>
    </ThemedScrollView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  container: {
    flex: 1,
    width: '90%',
    gap: 24,
    margin: 'auto',
    justifyContent: 'space-around',
  },
  image: {
    width: '100%',
  },
  locationPermission: {
    gap: 24,
    width: '100%',
  },
});

export default EnableLocationScreen;