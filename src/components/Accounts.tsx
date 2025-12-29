import React, {useState} from 'react';
import {Platform, StyleSheet} from 'react-native';
import SettingOption from './common/SettingOption';
import CommonHeader from './common/CommonHeader';
import {useAppTheme} from '../contexts/ThemeContext';
import ThemedScrollView from './themed/ThemedScrollView';
import {useAuth} from '../contexts/AuthContext';
import {useTranslation} from 'react-i18next';
import ThemedSafeArea from './themed/ThemedSafeArea';
import {NavigationProp, ParamListBase} from '@react-navigation/native';
import CustomModal from './common/Modal';
import useSWR, {mutate} from 'swr';
import {SwrConf} from '../configs/swr-fetcher';
import CustomButton from './common/Button';
import ThemedView from './themed/ThemedView';
import UserServices from '../services/user-api.service';
import { showToast } from '../utils/functions';

type AccountItem = {
  text: string;
  onPress?: () => void;
  type?: 'toggle' | 'slider';
};

const Accounts = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const auth = useAuth();
  const {theme} = useAppTheme();
  const {t} = useTranslation('accounts');
  const [visible, setVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  const {data: User} = useSWR(
    SwrConf.User.profile.key,
    SwrConf.User.profile.fetcher,
    SwrConf.User.profile.config,
  );

  const accountItems: AccountItem[] = [
    // {
    //   text: t('activePauseAccount'),
    // },
    // {
    //   text: t('changeSignInMethod'),
    // },
    // {
    //   text: t('passwordAndSecurity'),
    // },
    // {
    //   type: 'toggle',
    //   text: t('enableLocation'),
    // },
    // {
    //   text: t('feedPreferences'),
    // },
    {
      text: t('flowers'),
      onPress: () => navigation.navigate('Flowers', { fromScreen: 'Account' })
    },
    {
      text: t('transactions'),
      onPress: () => navigation.navigate('Transactions'),
    },
    {
      text: t('blockedUsers'),
      onPress: () => navigation.navigate('BlockedUsers'),
    },
    {
      text: t('closeAccount'),
      onPress: () => setDeleteModalVisible(true),
    },
  ];

  const onSignOut = async () => {
    mutate(() => true, undefined, {revalidate: false});
    try {
      await auth.signOut();
    } catch (error) {
      throw error;
    }
  };

  const onDeleteAccount = async () => {
    try {
      await UserServices.deleteAccount();
      mutate(() => true, undefined, {revalidate: false});
      await auth.signOut();
      showToast('success', 'Your account has been deleted successfully.');
    } catch (error: any) {
      showToast(
        'error',
        'We were unable to delete your account at this time. Please try again later.',
      );
    }
  };

  return (
    <ThemedScrollView lightColor={theme.colors.background}>
      <CommonHeader headerText={t('accounts')} />
      <CustomModal
        setVisible={setDeleteModalVisible}
        visible={deleteModalVisible}
        onSubmit={onDeleteAccount}
        title="Are you sure you want to delete your account? This action is irreversible. All your data will be permanently deleted."
      />
      <CustomModal
        setVisible={setVisible}
        visible={visible}
        onSubmit={onSignOut}
        title="Don't go! Your soulmate could be just one more swipe away!"
      />
      <ThemedSafeArea edges={['bottom']} style={styles.safeArea}>
        {User && User.role === 'ENTERTAINER' && (
          <SettingOption
            type={'slider'}
            title={t('entertainingNow')}
            onPress={() => navigation.navigate('GoLive')}
          />
        )}
        {accountItems.map((item, index) => (
          <SettingOption
            key={index}
            title={item.text}
            onPress={item.onPress}
            {...(item.type ? {type: item.type} : {})}
          />
        ))}

        <ThemedView style={styles.signOutContainer}>
          <CustomButton
            title={t('signOut')}
            variant="filled"
            onPress={() => setVisible(true)}
          />
        </ThemedView>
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
  signOutContainer: {
    // marginTop: 32,
    // marginBottom: 16,
  },
});

export default Accounts;