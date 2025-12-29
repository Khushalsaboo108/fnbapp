import React from 'react';
import {Image, StyleSheet, PermissionsAndroid, Platform} from 'react-native';
import {useTranslation} from 'react-i18next';
import CustomButton from './common/Button';
import AuthHeader from './common/AuthHeader';
import ThemedView from './themed/ThemedView';
import ThemedSafeArea from './themed/ThemedSafeArea';
import {useAppTheme} from '../contexts/ThemeContext';
import {
  CommonActions,
  NavigationProp,
  ParamListBase,
} from '@react-navigation/native';
import SkipButton from './common/SkipButton';
import {RESULTS} from 'react-native-permissions';
import {showToast} from '../utils/functions';
import {ChatImage} from '../assets/images';
import PushNotificationIOS from '@react-native-community/push-notification-ios';

const EnableNotificationScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('enableNotification');

  const checkApplicationPermission = async () => {
    if (Platform.OS === 'ios') {
      try {
        const authStatus = await PushNotificationIOS.requestPermissions();

        if (authStatus.alert || authStatus.badge || authStatus.sound) {
          showToast('success', 'Notification permissions granted.');
        } else {
          showToast(
            'error',
            'Notification permissions denied! You can enable notifications later.',
          );
        }
      } catch (error) {
        console.error('Error requesting notification permissions:', error);
      }
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{name: 'Welcome'}],
        }),
      );
    } else {
      try {
        const results = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );
        if (results === RESULTS.GRANTED) {
          showToast('success', 'Notification permissions granted.');
        } else {
          showToast(
            'error',
            'Notification permissions denied! You can enable notifications later.',
          );
        }
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{name: 'Welcome'}],
          }),
        );
      } catch (error) {
        throw error;
      }
    }
  };

  return (
    <ThemedSafeArea lightColor={theme.colors.background}>
      <ThemedView style={styles.buttonContainer}>
        <SkipButton
          onPress={() =>
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{name: 'Welcome'}],
              }),
            )
          }
        />
      </ThemedView>
      <ThemedView lightColor={theme.colors.background} style={styles.container}>
        <Image source={ChatImage} style={styles.image} resizeMode="contain" />
        <AuthHeader
          title={t('enableNotifications')}
          subTitle={t('stayConnected')}
        />
        <CustomButton
          title={t('continue')}
          onPress={() => checkApplicationPermission()}
        />
      </ThemedView>
    </ThemedSafeArea>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '90%',
    margin: 'auto',
    justifyContent: 'space-around',
  },
  buttonContainer: {
    width: '90%',
    alignItems: 'flex-end',
    marginTop: 35,
    marginHorizontal: 'auto',
  },
  image: {
    width: '100%',
  },
});

export default EnableNotificationScreen;
