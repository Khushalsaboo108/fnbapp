import { Platform } from 'react-native';

const USE_TEST_ADS = __DEV__;

const TEST_AD_UNITS = {
  ios: {
    native: 'ca-app-pub-3940256099942544/3986624511',
  },
  android: {
    native: 'ca-app-pub-3940256099942544/2247696110',
  },
};

const PROD_AD_UNITS = {
  ios: {
    native: 'ca-app-pub-0057562438715197/3854182115',
  },
  android: {
    native: 'ca-app-pub-0057562438715197/6818825605',
  },
};

const getAdUnits = () => {
  if (USE_TEST_ADS) {
    console.log('Using TEST ad units');
    return TEST_AD_UNITS;
  }
  console.log('Using PRODUCTION ad units');
  return PROD_AD_UNITS;
};

const adUnits = getAdUnits();

export const AdConfig = {
  nativeAdUnitId: Platform.select({
    ios: adUnits.ios.native,
    android: adUnits.android.native,
  }) || '',
};

export const AD_DISPLAY_CONFIG = {
  SWIPES_BEFORE_AD: 2,
  GALLERY_AD_FREQUENCY: 2,
  ENABLE_ADS: true,
  FORCE_AD_FAILURE: false,
};