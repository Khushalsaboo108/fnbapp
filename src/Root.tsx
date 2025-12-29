/* eslint-disable react/no-unstable-nested-components */
import React, {useEffect} from 'react';
import {Provider as PaperProvider} from 'react-native-paper';
import {ThemeProvider, ThemeContext} from './contexts/ThemeContext';
import App from './App';
import {LanguageProvider} from './contexts/LanguageContext';
import './i18n/index';
import {AuthProvider} from './contexts/AuthContext';
import {SWRConfig} from 'swr';
import {LoadingDialogProvider} from './contexts/LoadingContext';
import Toast from 'react-native-toast-message';
import CustomToast from './components/common/Toast';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {Alert, Platform, StatusBar, StyleSheet} from 'react-native';
import {FilterProvider} from './contexts/FilterContext';
import {hideNavigationBar} from 'react-native-navigation-bar-color';
import * as RNIap from 'react-native-iap';
import {productIds} from './constants/const';
import {SocketProvider} from './contexts/SocketContext';
import messaging from '@react-native-firebase/messaging';

export default function Root() {
  const skus = Platform.select({
    ios: productIds,
    android: productIds,
  });

  useEffect(() => {
    (async () => {
      if (!skus || skus.length === 0) {
        return;
      }

      try {
        await RNIap.initConnection();

        const items = await RNIap.getProducts({skus});

        if (items.length === 0) {
          return;
        }
      } catch (error) {
        console.error('Error initializing IAP or fetching products:', error);
      }
    })();

    return () => {
      RNIap.endConnection();
    };
  }, [skus]);

  useEffect(() => {
    hideNavigationBar();
    (async () => {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        console.log('Authorization status:', authStatus);
      }
    })();

    const unsubscribe = messaging().onMessage(async remoteMessage => {
      // Alert.alert('A new FCM message arrived!', JSON.stringify(remoteMessage));
    });

    return unsubscribe;
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <ThemeProvider>
        <ThemeContext.Consumer>
          {({theme}) => (
            <PaperProvider theme={theme}>
              <LoadingDialogProvider>
                <AuthProvider>
                  <FilterProvider>
                    <LanguageProvider>
                      <SocketProvider>
                        <RootStackWithSWRConfig />
                      </SocketProvider>
                    </LanguageProvider>
                  </FilterProvider>
                </AuthProvider>
              </LoadingDialogProvider>
            </PaperProvider>
          )}
        </ThemeContext.Consumer>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const RootStackWithSWRConfig = () => {
  return (
    <SWRConfig
      value={{
        dedupingInterval: 1000,
        revalidateOnFocus: true,
        revalidateOnReconnect: true,
        shouldRetryOnError: false,
        keepPreviousData: true,
      }}>
      <StatusBar backgroundColor={'transparent'} barStyle={'dark-content'} />
      <App />
      <Toast
        config={{
          success: props => <CustomToast {...props} />,
          error: props => <CustomToast {...props} />,
          info: props => <CustomToast {...props} />,
        }}
      />
    </SWRConfig>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
