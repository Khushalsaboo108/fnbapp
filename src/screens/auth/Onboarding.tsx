import React from 'react';
import {Image, StyleSheet} from 'react-native';
import CustomButton from '../../components/common/Button';
import ThemedText from '../../components/themed/ThemedText';
import {NavigationProp, ParamListBase} from '@react-navigation/native';
import ThemedView from '../../components/themed/ThemedView';
import ThemedSafeArea from '../../components/themed/ThemedSafeArea';
import ThemedScrollView from '../../components/themed/ThemedScrollView';
import {useAppTheme} from '../../contexts/ThemeContext';
import {useTranslation} from 'react-i18next';
import {CommonFlowerIcon} from '../../assets/images';

const OnboardingScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('onboarding');

  return (
    <ThemedScrollView lightColor={theme.colors.background}>
      <ThemedSafeArea style={styles.safeArea}>
        <ThemedView style={styles.container}>
          <ThemedView style={styles.content}>
            <ThemedText lightColor={theme.colors.primary} style={styles.title}>
              {t('F&B')}
            </ThemedText>
            <Image
              source={CommonFlowerIcon}
              style={styles.image}
              resizeMode="contain"
            />
            <ThemedText
              lightColor={theme.colors.neutralDark}
              style={styles.subtitle}>
              {t('bringingPeople')}
            </ThemedText>
          </ThemedView>
          <ThemedView style={styles.buttonsContainer}>
            <CustomButton
              title={t('Imnew')}
              onPress={() =>
                navigation.navigate('SignUpLayout', {screen: 'Introduction'})
              }
            />
            <CustomButton
              title={t('IamHere')}
              onPress={() =>
                navigation.navigate('SignInLayout', {screen: 'Login'})
              }
            />
          </ThemedView>
        </ThemedView>
        <ThemedView style={styles.footer}>
          <ThemedText
            lightColor={theme.colors.neutralDark}
            style={styles.footerText}>
            {t('Bycontinuing')}
            {'\n'}
            <ThemedText onPress={() => navigation.navigate('TermsConditions')} lightColor={theme.colors.primary} style={styles.link}>
              {t('termsOfService')}
            </ThemedText>
            {'  '}
            {t('and')} {'  '}
            <ThemedText onPress={() => navigation.navigate('PrivacyPolicy')} lightColor={theme.colors.primary} style={styles.link}>
              {t('privacyPolicy')}
            </ThemedText>
          </ThemedText>
        </ThemedView>
      </ThemedSafeArea>
    </ThemedScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '90%',
    margin: 'auto',
    gap: 24,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  safeArea: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 52,
  },
  content: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  title: {
    fontSize: 40,
    fontFamily: 'Poppins-ExtraBold',
  },
  image: {
    width: '100%',
    height: 250,
    marginBottom: 24,
  },
  subtitle: {
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 40,
    fontFamily: 'Poppins-SemiBold',
  },
  buttonsContainer: {
    width: '100%',
    gap: 24,
  },
  footer: {
    alignItems: 'center',
    marginBottom: 24,
    width: '90%',
    margin: 'auto',
  },
  footerText: {
    fontSize: 14,
    textAlign: 'center',
    fontFamily: 'Poppins-Regular',
  },
  link: {
    fontFamily: 'Poppins-SemiBoldItalic',
  },
});

export default OnboardingScreen;
