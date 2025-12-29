import React from 'react';
import {KeyboardAvoidingView, Platform, StyleSheet} from 'react-native';
import CustomButton from '../../../components/common/Button';
import AuthHeader from '../../../components/common/AuthHeader';
import ThemedView from '../../../components/themed/ThemedView';
import CustomTextInput from '../../../components/common/Input';
import {
  NavigationProp,
  ParamListBase,
  RouteProp,
  useRoute,
} from '@react-navigation/native';
import ThemedSafeArea from '../../../components/themed/ThemedSafeArea';
import BackButton from '../../../components/buttons/BackButton';
import {useAppTheme} from '../../../contexts/ThemeContext';
import ThemedScrollView from '../../../components/themed/ThemedScrollView';
import AuthFooter from '../../../components/common/AuthFooter';
import {useTranslation} from 'react-i18next';
import {Controller, useForm} from 'react-hook-form';
import {EMAILREGEX} from '../../../constants/const';
import ThemedText from '../../../components/themed/ThemedText';
import {useLoadingDialog} from '../../../contexts/LoadingContext';
import {showToast} from '../../../utils/functions';
import OAuthServices from '../../../services/oauth-api.service';
import {useAuth} from '../../../contexts/AuthContext';

type TFormData = {
  email: string;
};

type TRouteProp = RouteProp<
  {
    GetEmail: {
      id: string;
      mode: 'signUp' | 'signIn';
    };
  },
  'GetEmail'
>;

const GetEmailScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('auth');
  const loadingDialog = useLoadingDialog();
  const route = useRoute<TRouteProp>();
  const {id, mode} = route.params;
  const auth = useAuth();

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<TFormData>();

  const onSubmit = async (formData: TFormData) => {
    const email = formData.email.trim();
    try {
      loadingDialog.show();
      let response;
      if (mode === 'signUp') {
        response = await OAuthServices.oAuthSignUp({
          email: email,
          id: id,
          type: 'facebook',
        });
      } else {
        response = await OAuthServices.oAuthSignIn({
          email: email,
          id: id,
          type: 'facebook',
        });
      }
      if (response.message && response.tokens) {
        showToast('success', response.message);
        await auth.signIn(response.tokens);
      }
    } catch (error) {
      throw error;
    } finally {
      loadingDialog.hide();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.navigation}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ThemedScrollView lightColor={theme.colors.background}>
        <ThemedSafeArea style={styles.safeArea}>
          <ThemedView style={styles.backButtonContainer}>
            <BackButton onPress={() => navigation.goBack()} />
          </ThemedView>
          <ThemedView
            lightColor={theme.colors.background}
            style={styles.container}>
            <AuthHeader
              title="Enter your email"
              subTitle={
                mode === 'signUp'
                  ? 'Email is required to complete the registration'
                  : 'Email is required to login'
              }
            />
            <ThemedView style={styles.content}>
              <Controller
                control={control}
                name="email"
                rules={{
                  required: 'Email is required',
                  pattern: {
                    value: EMAILREGEX,
                    message: 'Invalid email format',
                  },
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <ThemedView style={styles.textBoxContainer}>
                    <CustomTextInput
                      placeholder={t('enterEmail')}
                      value={value}
                      onChangeText={text => onChange(text.replace(/\s+/g, ''))}
                      onBlur={onBlur}
                    />
                    {errors.email && (
                      <ThemedText
                        lightColor={theme.colors.error}
                        style={styles.errorText}>
                        {errors.email.message}
                      </ThemedText>
                    )}
                  </ThemedView>
                )}
              />
            </ThemedView>
            <CustomButton
              title={
                mode === 'signUp'
                  ? 'Sign Up with Facebook'
                  : 'Sign In with Facebook'
              }
              onPress={handleSubmit(onSubmit)}
            />
          </ThemedView>
          <AuthFooter
            footerText={
              mode === 'signUp'
                ? t('alreadyHaveAnAccount')
                : t('dontHaveAnAccount')
            }
            linkText={mode === 'signUp' ? t('signIn') : t('signUp')}
            handleOnPress={() =>
              mode === 'signUp'
                ? navigation.navigate('SignInLayout', {screen: 'Login'})
                : navigation.navigate('SignUpLayout', {screen: 'Register'})
            }
          />
        </ThemedSafeArea>
      </ThemedScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  navigation: {
    flex: 1,
  },
  container: {
    flex: 1,
    width: '90%',
    gap: 24,
    margin: 'auto',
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
  content: {
    width: '100%',
    gap: 24,
  },
  forgotPassword: {
    alignItems: 'flex-end',
  },
  forgotPasswordText: {
    padding: 10,
    fontFamily: 'Poppins-SemiBold',
  },
  textBoxContainer: {
    gap: 8,
  },
  errorText: {
    width: '100%',
    paddingLeft: 20,
    margin: 'auto',
    fontFamily: 'Poppins-Regular',
  },
});

export default GetEmailScreen;
