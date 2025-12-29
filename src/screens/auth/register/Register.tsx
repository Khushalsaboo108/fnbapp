import React from 'react';
import {KeyboardAvoidingView, Platform, StyleSheet} from 'react-native';
import {useForm, Controller} from 'react-hook-form';
import CustomButton from '../../../components/common/Button';
import AuthHeader from '../../../components/common/AuthHeader';
import AuthFooter from '../../../components/common/AuthFooter';
import ThemedView from '../../../components/themed/ThemedView';
import CustomTextInput from '../../../components/common/Input';
import {NavigationProp, ParamListBase} from '@react-navigation/native';
import {EMAILREGEX, PASSWORD_RULES} from '../../../constants/const';
import BackButton from '../../../components/buttons/BackButton';
import {useAppTheme} from '../../../contexts/ThemeContext';
import ThemedScrollView from '../../../components/themed/ThemedScrollView';
import ThemedSafeArea from '../../../components/themed/ThemedSafeArea';
import ThemedText from '../../../components/themed/ThemedText';
import {useTranslation} from 'react-i18next';
import {useLoadingDialog} from '../../../contexts/LoadingContext';
import AuthServices from '../../../services/auth-api.service';
import {HandleApiError, showToast} from '../../../utils/functions';

type TFormData = {
  email: string;
  password: string;
  confirmPassword: string;
};

const RegisterForm = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const loadingDialog = useLoadingDialog();
  const {t} = useTranslation('auth');
  const {
    control,
    handleSubmit,
    formState: {errors},
    getValues,
    trigger,
  } = useForm<TFormData>();

  const onSubmit = async (formData: TFormData) => {
    const email = formData.email.trim();
    const password = formData.password.trim();
    try {
      loadingDialog.show();
      const response = await AuthServices.signUp({email, password});
      response.message && showToast('success', response.message);
      response &&
        navigation.navigate('RegisterFormLayout', {
          screen: 'RegisterOtp',
          params: {
            email,
            password,
          },
        });
    } catch (error) {
      HandleApiError(error);
    } finally {
      loadingDialog.hide();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.navigation}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ThemedScrollView
        automaticallyAdjustKeyboardInsets={true}
        lightColor={theme.colors.background}>
        <ThemedSafeArea style={styles.safeArea}>
          <ThemedView style={styles.backButtonContainer}>
            <BackButton onPress={() => navigation.goBack()} />
          </ThemedView>
          <ThemedView style={styles.container}>
            <AuthHeader
              title={t('createYourAccount')}
              subTitle={t('joinTheCommunity')}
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
                      onBlur={onBlur}
                      autoCapitalize={'none'}
                      onChangeText={text => onChange(text.replace(/\s+/g, ''))}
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
              <Controller
                control={control}
                name="password"
                rules={PASSWORD_RULES}
                render={({field: {onChange, onBlur, value}}) => (
                  <ThemedView style={styles.textBoxContainer}>
                    <CustomTextInput
                      placeholder={t('enterPassword')}
                      value={value}
                      onBlur={onBlur}
                      autoCapitalize={'none'}
                      onChangeText={text => {
                        const trimmedText = text.replace(/\s+/g, '');
                        onChange(trimmedText);
                        trigger('password');
                      }}
                      secureTextEntry
                      showPasswordStrengthMeter
                    />
                    {errors.password && (
                      <ThemedText
                        lightColor={theme.colors.error}
                        style={styles.errorText}>
                        {errors.password.message}
                      </ThemedText>
                    )}
                  </ThemedView>
                )}
              />
              <Controller
                control={control}
                name="confirmPassword"
                rules={{
                  required: 'Confirm Password is required',
                  validate: value =>
                    value === getValues('password') || 'Passwords do not match',
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <ThemedView style={styles.textBoxContainer}>
                    <CustomTextInput
                      placeholder={t('confirmPassword')}
                      value={value}
                      onBlur={onBlur}
                      autoCapitalize={'none'}
                      onChangeText={text => onChange(text.replace(/\s+/g, ''))}
                      secureTextEntry
                    />
                    {errors.confirmPassword && (
                      <ThemedText
                        lightColor={theme.colors.error}
                        style={styles.errorText}>
                        {errors.confirmPassword.message}
                      </ThemedText>
                    )}
                    <ThemedText
                      lightColor={theme.colors.text}
                      style={styles.passwordContainer}>
                      <ThemedText style={styles.passwordtitle}>
                        Note:{' '}
                      </ThemedText>
                      {t('passwordValidation')}
                    </ThemedText>
                  </ThemedView>
                )}
              />
            </ThemedView>
            <CustomButton
              title={t('signUpWithEmail')}
              onPress={handleSubmit(onSubmit)}
            />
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
  textBoxContainer: {
    gap: 8,
    position: 'relative',
  },
  errorText: {
    width: '100%',
    paddingLeft: 20,
    margin: 'auto',
    fontFamily: 'Poppins-Regular',
  },
  passwordContainer: {
    width: '90%',
    textAlign: 'center',
    marginHorizontal: 'auto',
    fontFamily: 'Poppins-Regular',
    marginTop: 24,
  },
  passwordtitle: {
    fontFamily: 'Poppins-Medium',
  },
});

export default RegisterForm;
