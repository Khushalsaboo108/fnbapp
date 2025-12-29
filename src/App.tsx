import React, {useEffect} from 'react';
import 'react-native-gesture-handler';
import {
  createNavigationContainerRef,
  NavigationContainer,
} from '@react-navigation/native';
import {useAuth} from './contexts/AuthContext';
import AuthLayout from './layouts/AuthLayout';
import PostRegisterLayout from './layouts/post-register/PostRegisterLayout';
import SplashScreen from 'react-native-splash-screen';
import useSWR from 'swr';
import {SwrConf} from './configs/swr-fetcher';
import PushNotificationIOS from '@react-native-community/push-notification-ios';
import {Alert, Platform} from 'react-native';
import UserServices from './services/user-api.service';
import mobileAds from 'react-native-google-mobile-ads';

export const navigationRef = createNavigationContainerRef();

const App = () => {
  const auth = useAuth();

  const {
    data: User,
    error: userError,
    mutate,
  } = useSWR(
    auth.session?.accessToken && auth.isAuthenticated
      ? SwrConf.User.profile.key
      : null,
    SwrConf.User.profile.fetcher,
    SwrConf.User.profile.config,
  );

  useEffect(() => {
    SplashScreen.hide();

    const initAds = async () => {
      try {
        await mobileAds().setRequestConfiguration({
          testDeviceIdentifiers: [
            '4FDAF335-8910-4DC5-B4EA-41192BE9A392', // iOS test device
            'd25e132a-ec18-4dc4-8e2c-e049913dfdcd', // Android physical device
          ],
        });
        console.log('AdMob test device configured');

        await mobileAds().initialize();
        console.log('Google Mobile Ads initialized');
      } catch (error) {
        console.error('Failed to initialize ads:', error);
      }
    };

    initAds();
  }, []);

  //   useEffect(() => {
  //   const setupPushNotifications = async () => {
  //     const permissions = await PushNotificationIOS.requestPermissions({
  //       alert: true,
  //       badge: true,
  //       sound: true,
  //     });

  //     if (permissions.alert || permissions.badge || permissions.sound) {
  //       PushNotificationIOS.addEventListener('register', async (token) => {
  //         console.log('📲 APNs Token:', token);
  //         try {
  //           await UserServices.updateDeviceToken(token);
  //           console.log('Token updated on backend');
  //         } catch (error) {
  //           console.error('Error updating token:', error);
  //         }
  //       });

  //       PushNotificationIOS.addEventListener('registrationError', error => {
  //         console.error('Push registration error:', error);
  //       });

  //       PushNotificationIOS.addEventListener('notification', notification => {
  //         console.log('Notification received:', notification);
  //         notification.finish(PushNotificationIOS.FetchResult.NoData);
  //       });
  //     }
  //   };

  //   if (Platform.OS === 'ios') {
  //     setupPushNotifications();
  //   }
  // }, []);

  useEffect(() => {
    const retryUserLogin = async (retryCount = 0) => {
      if (retryCount >= 3) {
        console.log('User still not found after retries. Logging out.');
        auth.signOut();
        return;
      }
      console.log(`Retry #${retryCount + 1}: Fetching user`);
      const result = await mutate();
      if (result) {
        console.log('User fetched in retry:', result);
        return;
      }
      setTimeout(() => {
        retryUserLogin(retryCount + 1);
      }, 500);
    };

    if (
      auth.session?.accessToken &&
      auth.isAuthenticated &&
      (userError?.response?.status === 401 ||
        userError?.response?.status === 404)
    ) {
      console.log('User not found, retrying...');
      retryUserLogin();
    }
  }, [auth, userError?.response?.status]);

  if (auth.authLoading) {
    return null;
  }

  return (
    <NavigationContainer ref={navigationRef}>
      {auth.isAuthenticated && auth.session?.accessToken ? (
        User ? (
          <PostRegisterLayout />
        ) : userError ? null : null
      ) : (
        <AuthLayout />
      )}
    </NavigationContainer>
  );
};

export default App;
