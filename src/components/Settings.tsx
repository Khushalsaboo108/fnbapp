import React from 'react';
import {StyleSheet} from 'react-native';
import CommonHeader from './common/CommonHeader';
import {useAppTheme} from '../contexts/ThemeContext';
import ThemedScrollView from './themed/ThemedScrollView';
import {NavigationProp, ParamListBase} from '@react-navigation/native';
import {Divider} from 'react-native-paper';
import {useTranslation} from 'react-i18next';
import ThemedSafeArea from './themed/ThemedSafeArea';
import SettingOption from './common/SettingOption';
import {
  SLockIcon,
  SMessageIcon,
  SNotificationIcon,
  SProfileIcon,
  SWorkIcon,
} from '../assets/images';

type SettingItem = {
  text: string;
  onPress?: () => void;
  image?: any;
  type?: 'toggle' | 'slider';
};

const Settings = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('settings');

  const settingsItems: SettingItem[] = [
    {
      text: t('account'),
      image: SProfileIcon,
      onPress: () => navigation.navigate('Accounts'),
    },
    // {
    //   type: 'toggle',
    //   text: t('enableNotifications'),
    //   image: SNotificationIcon,
    // },
    // {
    //   text: t('manageSubscriptions'),
    //   image: SWorkIcon,
    // },
    // {
    //   text: t('messageOptions'),
    //   image: SMessageIcon,
    // },
    // {
    //   type: 'slider',
    //   text: t('privacyOptions'),
    //   image: SLockIcon,
    // },
    // {
    //   text: t('safety'),
    // },
    {
      text: t('feedback'),
      onPress: () => navigation.navigate('Feedback'),
    },
    {
      text: t('helpCenter'),
      onPress: () => navigation.navigate('HelpCenter'),
    },
    {
      text: t('termsConditions'),
      onPress: () => navigation.navigate('TermsConditions'),
    },
    {
      text: t('privacyPolicy'),
      onPress: () => navigation.navigate('PrivacyPolicy'),
    },
  ];

  return (
    <ThemedScrollView lightColor={theme.colors.background}>
      <CommonHeader headerText={t('settings')} />
      <ThemedSafeArea edges={['bottom']} style={styles.safeArea}>
        {settingsItems.map((item, index) => (
          <React.Fragment key={index}>
            <SettingOption
              title={item.text}
              image={item.image}
              onPress={item.onPress}
              {...(item.type ? {type: item.type} : {})}
            />
            {item.text === t('account') && (
              <Divider bold style={{backgroundColor: theme.colors.grey}} />
            )}
          </React.Fragment>
        ))}
      </ThemedSafeArea>
    </ThemedScrollView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    marginHorizontal: 'auto',
    width: '90%',
    gap: 28,
    marginTop: 32,
  },
});

export default Settings;
