import React from 'react';
import {Platform, StyleSheet} from 'react-native';
import CustomButton from '../../components/common/Button';
import AuthFooter from '../../components/common/AuthFooter';
import ThemedText from '../../components/themed/ThemedText';
import AuthHeader from '../../components/common/AuthHeader';
import {NavigationProp, ParamListBase} from '@react-navigation/native';
import ThemedView from '../../components/themed/ThemedView';
import ThemedSafeArea from '../../components/themed/ThemedSafeArea';
import BackButton from '../../components/buttons/BackButton';
import ThemedScrollView from '../../components/themed/ThemedScrollView';
import {useAppTheme} from '../../contexts/ThemeContext';
import {useTranslation} from 'react-i18next';
import GoogleLogin from '../../components/GoogleSignIn';
import FacebookLogin from '../../components/FacebookSignIn';
import AppleLogin from '../../components/AppleSignIn';

const SignUpScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('auth');

  return (
    <ThemedScrollView lightColor={theme.colors.background}>
      <ThemedSafeArea style={styles.safeArea}>
        <ThemedView style={styles.backButtonContainer}>
          <BackButton onPress={() => navigation.navigate('OnboardingLayout')} />
        </ThemedView>
        <ThemedView style={styles.container}>
          <AuthHeader
            title={t('createYourAccount')}
            subTitle={t('joinTheCommunity')}
          />
          <ThemedView style={styles.buttonsContainer}>
            <CustomButton
              title={t('signUpWithEmail')}
              onPress={() =>
                navigation.navigate('RegisterFormLayout', {
                  screen: 'RegisterForm',
                })
              }
            />
            <ThemedView style={styles.OffContainer}>
              <ThemedView
                lightColor={theme.colors.neutralDark}
                style={styles.line}>
                {''}
              </ThemedView>
              <ThemedText
                lightColor={theme.colors.neutralDark}
                style={styles.orText}>
                {t('or')}
              </ThemedText>
              <ThemedView
                lightColor={theme.colors.neutralDark}
                style={styles.line}>
                {''}
              </ThemedView>
            </ThemedView>
            {Platform.OS === 'ios' && <AppleLogin mode="signUp" />}
            {/* <FacebookLogin mode="signUp" /> */}
            <GoogleLogin mode="signUp" />
          </ThemedView>
        </ThemedView>
        <AuthFooter
          footerText={t('alreadyHaveAnAccount')}
          linkText={t('signIn')}
          handleOnPress={() =>
            navigation.navigate('SignInLayout', {screen: 'Login'})
          }
        />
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
    gap: 24,
  },
  backButtonContainer: {
    width: '90%',
    alignItems: 'flex-start',
    marginLeft: 35,
    marginTop: 35,
    marginHorizontal: 'auto',
  },
  buttonsContainer: {
    width: '100%',
    gap: 24,
  },
  OffContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: {
    width: '40%',
    height: 1,
  },
  orText: {
    marginHorizontal: 10,
    fontSize: 18,
    fontFamily: 'Poppins-Regular',
  },
});

export default SignUpScreen;
