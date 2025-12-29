import React from 'react';
import {KeyboardAvoidingView, Platform, StyleSheet} from 'react-native';
import CustomButton from './common/Button';
import AuthHeader from './common/AuthHeader';
import AuthFooter from './common/AuthFooter';
import ThemedView from './themed/ThemedView';
import CustomTextInput from './common/Input';
import {
  NavigationProp,
  ParamListBase,
  RouteProp,
  useRoute,
} from '@react-navigation/native';
import ThemedSafeArea from './themed/ThemedSafeArea';
import BackButton from './buttons/BackButton';
import {useAppTheme} from '../contexts/ThemeContext';
import ThemedScrollView from './themed/ThemedScrollView';
import {Controller, useForm} from 'react-hook-form';
import {useLoadingDialog} from '../contexts/LoadingContext';
import ThemedText from './themed/ThemedText';
import {useTranslation} from 'react-i18next';
import AuthServices from '../services/auth-api.service';
import {HandleApiError, showToast} from '../utils/functions';
import {PASSWORD_RULES} from '../constants/const';

type TRouteProp = RouteProp<
  {
    RegisterFormLayout: undefined;
    ResetPassword: {
      accessToken: string;
    };
  },
  'ResetPassword'
>;

type TFormData = {
  password: string;
  confirmPassword: string;
};

const ResetPasswordScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const loadingDialog = useLoadingDialog();
  const {t} = useTranslation('auth');
  const route = useRoute<TRouteProp>();
  const {accessToken} = route?.params;

  const {
    control,
    handleSubmit,
    formState: {errors},
    getValues,
  } = useForm<TFormData>();

  const onSubmit = async (formData: TFormData) => {
    const password = formData.password.trim();
    try {
      loadingDialog.show();
      const response = await AuthServices.resetPassword(
        {password},
        accessToken,
      );
      response.message && showToast('success', response.message);
      response && navigation.navigate('Login');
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
      <ThemedScrollView lightColor={theme.colors.background}>
        <ThemedSafeArea style={styles.safeArea}>
          <ThemedView style={styles.backButtonContainer}>
            <BackButton onPress={() => navigation.goBack()} />
          </ThemedView>
          <ThemedView
            lightColor={theme.colors.background}
            style={styles.container}>
            <AuthHeader
              title="Set a new password"
              subTitle={
                'Just make sure that your new one is hard to crack (and forget!).'
              }
            />
            <ThemedView style={styles.content}>
              <Controller
                control={control}
                name="password"
                rules={PASSWORD_RULES}
                render={({field: {onChange, onBlur, value}}) => (
                  <ThemedView style={styles.textBoxContainer}>
                    <CustomTextInput
                      placeholder={t('enterPassword')}
                      value={value}
                      onChangeText={text => onChange(text.replace(/\s+/g, ''))}
                      onBlur={onBlur}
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
                  </ThemedView>
                )}
              />
            </ThemedView>
            <CustomButton
              title={'Reset Password'}
              onPress={handleSubmit(onSubmit)}
            />
          </ThemedView>
          <AuthFooter
            footerText="Don't have an Account?"
            linkText="Register"
            handleOnPress={() =>
              navigation.navigate('SignUpLayout', {screen: 'Register'})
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

export default ResetPasswordScreen;
