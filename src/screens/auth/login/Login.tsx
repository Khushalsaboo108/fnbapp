import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import CustomButton from '../../../components/common/Button';
import AuthHeader from '../../../components/common/AuthHeader';
import AuthFooter from '../../../components/common/AuthFooter';
import ThemedText from '../../../components/themed/ThemedText';
import ThemedView from '../../../components/themed/ThemedView';
import CustomTextInput from '../../../components/common/Input';
import {NavigationProp, ParamListBase} from '@react-navigation/native';
import {useForm, Controller} from 'react-hook-form';
import {EMAILREGEX} from '../../../constants/const';
import BackButton from '../../../components/buttons/BackButton';
import {useAppTheme} from '../../../contexts/ThemeContext';
import ThemedScrollView from '../../../components/themed/ThemedScrollView';
import ThemedSafeArea from '../../../components/themed/ThemedSafeArea';
import {useTranslation} from 'react-i18next';
import {useAuth} from '../../../contexts/AuthContext';
import {useLoadingDialog} from '../../../contexts/LoadingContext';
import {HandleApiError, showToast} from '../../../utils/functions';
import AuthServices from '../../../services/auth-api.service';

type TFormData = {
  email: string;
  password: string;
};

const LoginForm = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const auth = useAuth();
  const loadingDialog = useLoadingDialog();
  const {t} = useTranslation('auth');
  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<TFormData>();

  const onSubmit = async (formData: TFormData) => {
    try {
      loadingDialog.show();
      const response = await AuthServices.signIn(formData);
      response && (await auth.signIn(response.tokens));
      response.message && showToast('success', response.message);
    } catch (error: any) {
      HandleApiError(error);
      showToast(
        'error',
        error?.response?.data?.message || 'Invalid email or password'
      );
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
              title={t('welcomeBack')}
              subTitle={t('logInToContinue')}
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
                      placeholder={t('enterYourEmail')}
                      value={value}
                      onChangeText={text => onChange(text.replace(/\s+/g, ''))}
                      onBlur={onBlur}
                      autoCapitalize={'none'}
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
                rules={{
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters',
                  },
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <ThemedView style={styles.textBoxContainer}>
                    <CustomTextInput
                      placeholder={t('enterYourPassword')}
                      value={value}
                      onChangeText={text => onChange(text.replace(/\s+/g, ''))}
                      onBlur={onBlur}
                      autoCapitalize={'none'}
                      secureTextEntry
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
              <TouchableOpacity style={styles.forgotPassword}>
                <ThemedText
                  lightColor={theme.colors.neutralDark}
                  style={styles.forgotPasswordText}
                  onPress={() => navigation.navigate('ForgetPassword')}>
                  {t('forgotYourPassword')}
                </ThemedText>
              </TouchableOpacity>
            </ThemedView>
            <CustomButton
              title={t('signInWithEmail')}
              onPress={handleSubmit(onSubmit)}
            />
          </ThemedView>
          <AuthFooter
            footerText={t('dontHaveAnAccount')}
            linkText={t('register')}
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
    fontSize: 14,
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

export default LoginForm;
