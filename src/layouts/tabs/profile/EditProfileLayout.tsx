import React, {useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import {useNavigation, NavigationProp, ParamListBase} from '@react-navigation/native';
import ThemedSafeArea from '../../../components/themed/ThemedSafeArea';
import CommonHeader from '../../../components/common/CommonHeader';
import {useAppTheme} from '../../../contexts/ThemeContext';
import {useTranslation} from 'react-i18next';
import QandAContent from '../../../screens/tabs/profile/edit-profile/QandAContent';
import PhotosContent from '../../../screens/tabs/profile/edit-profile/PhotosContent';
import DetailsContent from '../../../screens/tabs/profile/edit-profile/DetailsContent';
import ThemedView from '../../../components/themed/ThemedView';
import ThemedText from '../../../components/themed/ThemedText';
import VideosContent from '../../../screens/tabs/profile/edit-profile/VideosContent';

const SCREEN_WIDTH = Dimensions.get('window').width;

type TabKey = 'qAndA' | 'photos' | 'videos' | 'details';

const EditProfileLayout = () => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('profile');
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [activeTab, setActiveTab] = useState<TabKey>('qAndA');

  const tabs: {key: TabKey; label: string}[] = [
    {key: 'qAndA', label: t('qAndA')},
    {key: 'photos', label: t('photos')},
    {key: 'videos', label: t('videos')},
    {key: 'details', label: t('details')},
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'qAndA':
        return <QandAContent navigation={navigation} />;
      case 'photos':
        return <PhotosContent />;
      case 'videos':
        return <VideosContent />;
      case 'details':
        return <DetailsContent navigation={navigation} />;
      default:
        return <QandAContent navigation={navigation} />;
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.navigation}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ThemedView style={styles.root} lightColor={theme.colors.background}>
        <CommonHeader headerText={t('editProfile')} />
        <ThemedSafeArea edges={['bottom']} style={styles.safeArea}>
          {/* Custom Tab Bar */}
          <ThemedView
            style={[
              styles.tabBarContainer,
              {backgroundColor: theme.colors.neutralLight},
            ]}>
            {tabs.map((tab, index) => {
              const isActive = activeTab === tab.key;
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[
                    styles.tabButton,
                    isActive && [
                      styles.tabButtonActive,
                      {
                        backgroundColor: theme.colors.neutralLight,
                        borderColor: theme.colors.primary,
                      },
                    ],
                  ]}
                  onPress={() => {
                    console.log(`Tab clicked: ${tab.key}`);
                    setActiveTab(tab.key);
                  }}
                  activeOpacity={0.7}>
                  <ThemedText
                    style={[
                      styles.tabLabel,
                      isActive && styles.tabLabelActive,
                    ]}
                    lightColor={
                      isActive ? theme.colors.primary : theme.colors.grey
                    }>
                    {tab.label}
                  </ThemedText>
                </TouchableOpacity>
              );
            })}
          </ThemedView>

          {/* Content Container */}
          <ThemedView style={styles.contentContainer}>
            {renderContent()}
          </ThemedView>
        </ThemedSafeArea>
      </ThemedView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: {flex: 1},
  navigation: {flex: 1},
  safeArea: {
    flex: 1,
    width: SCREEN_WIDTH * 0.9,
    alignSelf: 'center',
    marginTop: 20,
  },
  tabBarContainer: {
    flexDirection: 'row',
    borderRadius: 16,
    marginBottom: 16,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  tabButtonActive: {
    borderBottomWidth: 2,
  },
  tabLabel: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
  },
  tabLabelActive: {
    fontFamily: 'Poppins-Bold',
  },
  contentContainer: {
    flex: 1,
  },
});

export default EditProfileLayout;