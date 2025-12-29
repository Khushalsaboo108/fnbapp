import React, {useEffect, useState, useRef} from 'react';
import {
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from 'react-native';
import BackButton from '../../../components/buttons/BackButton';
import ThemedView from '../../../components/themed/ThemedView';
import ThemedSafeArea from '../../../components/themed/ThemedSafeArea';
import {useTranslation} from 'react-i18next';
import ThemedScrollView from '../../../components/themed/ThemedScrollView';
import AuthFooter from '../../../components/common/AuthFooter';
import {
  NavigationProp,
  ParamListBase,
  RouteProp,
  useRoute,
} from '@react-navigation/native';
import CustomButton from '../../../components/common/Button';
import OtpInstructions from '../../../components/common/OtpInstructions';
import CodeBox from '../../../components/common/CodeBox';
import {useAppTheme} from '../../../contexts/ThemeContext';
import {
  handleInputChange,
  handleBackspace,
  showToast,
  otpTimer,
  HandleApiError,
} from '../../../utils/functions';
import {useLoadingDialog} from '../../../contexts/LoadingContext';
import AuthServices from '../../../services/auth-api.service';
import ThemedText from '../../../components/themed/ThemedText';
import {OTP_TIMER_DURATION} from '../../../constants/const';

type TRouteProp = RouteProp<
  {
    LoginFormLayout: undefined;
    ResetOtp: {
      email: string;
    };
  },
  'ResetOtp'
>;

const ResetOtpScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const [isFocus] = useState<boolean | null>(null);
  const [code, setCode] = useState<string[]>(Array(4).fill(''));
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const {theme} = useAppTheme();
  const inputs = useRef<(TextInput | null)[]>([]);
  const {t} = useTranslation('auth');
  const loadingDialog = useLoadingDialog();
  const route = useRoute<TRouteProp>();
  const {email} = route?.params;
  const [timer, setTimer] = useState<number>(OTP_TIMER_DURATION);

  const handleVerifyOtp = async () => {
    try {
      loadingDialog.show();
      const otp = code.join('');
      const response = await AuthServices.verifyEmail({
        otp,
        email,
      });
      response.message && showToast('success', response.message);
      response &&
        !!response.tokens.accessToken &&
        navigation.navigate('LoginFormLayout', {
          screen: 'ResetPassword',
          params: {
            accessToken: response.tokens.accessToken,
          },
        });
    } catch (error) {
      HandleApiError(error);
    } finally {
      loadingDialog.hide();
    }
  };

  const handleResendOtp = async () => {
    try {
      loadingDialog.show();
      const response = await AuthServices.forgetPassword({
        email,
      });
      if (response.message) {
        setTimer(OTP_TIMER_DURATION);
        setCode(Array(4).fill(''));
        setActiveIndex(0);
        showToast('success', response.message);
      }
    } catch (error) {
      HandleApiError(error);
    } finally {
      loadingDialog.hide();
    }
  };

  useEffect(() => {
    if (inputs.current[0]) {
      inputs.current[0].focus();
    }
  }, [isFocus]);

  useEffect(() => {
    if (timer > 0) {
      const timerId = setTimeout(() => setTimer(timer - 1), 1000);
      return () => clearTimeout(timerId);
    }
  }, [timer]);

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
            <ThemedView style={styles.timerContainer}>
              <ThemedText
                style={[styles.timer, {color: theme.colors.neutralDark}]}>
                {otpTimer(timer)}
              </ThemedText>
              <OtpInstructions text={t('enterVerificationCode')} subText={t('emailCheckInstruction')} />
            </ThemedView>
            <ThemedView style={styles.otpContainer}>
              {code.map((digit, index) => (
                <CodeBox
                  key={index}
                  ref={input => (inputs.current[index] = input)}
                  digit={digit}
                  index={index}
                  activeIndex={activeIndex}
                  onChangeText={text =>
                    handleInputChange(text, index, code, setCode, inputs)
                  }
                  onFocus={() => setActiveIndex(index)}
                  onKeyPress={event =>
                    handleBackspace(event, index, code, setCode, inputs)
                  }
                />
              ))}
            </ThemedView>
            <CustomButton
              disabled={code.some(digit => !digit)}
              title="Verify OTP"
              onPress={handleVerifyOtp}
            />
          </ThemedView>
          <AuthFooter
            footerText={t('didntReceiveCode')}
            linkText={t('sendAgain')}
            handleOnPress={handleResendOtp}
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
  safeArea: {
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
  container: {
    flex: 1,
    width: '90%',
    gap: 24,
    margin: 'auto',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  timerContainer: {
    gap: 24,
  },
  otpContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  timer: {
    fontSize: 34,
    textAlign: 'center',
    fontFamily: 'Poppins-Bold',
    lineHeight: 64,
  },
});

export default ResetOtpScreen;
