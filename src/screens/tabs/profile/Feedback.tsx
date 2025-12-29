import React from 'react';
import {StyleSheet, KeyboardAvoidingView, Platform} from 'react-native';
import {useForm, Controller} from 'react-hook-form';
import ThemedSafeArea from '../../../components/themed/ThemedSafeArea';
import ThemedView from '../../../components/themed/ThemedView';
import CustomButton from '../../../components/common/Button';
import ThemedText from '../../../components/themed/ThemedText';
import CommonHeader from '../../../components/common/CommonHeader';
import {useAppTheme} from '../../../contexts/ThemeContext';
import {useTranslation} from 'react-i18next';
import CustomTextAreaInput from '../../../components/common/TextAreaInput';
import {showToast} from '../../../utils/functions';
import {useLoadingDialog} from '../../../contexts/LoadingContext';
import UserServices from '../../../services/user-api.service';
import ThemedScrollView from '../../../components/themed/ThemedScrollView';
import AuthFooter from '../../../components/common/AuthFooter';
import { NavigationProp, ParamListBase } from '@react-navigation/native';

type FeedbackFormData = {
  feedback: string;
};

const FeedbackScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('feedback');
  const loadingDialog = useLoadingDialog();

  const {
    control,
    handleSubmit,
    reset,
    formState: {errors, isValid},
  } = useForm<FeedbackFormData>();

  const handleFeedbackSubmit = async (formData: FeedbackFormData) => {
    loadingDialog.show();
    try {
      const response = await UserServices.submitFeedback(formData.feedback);
      response.message && showToast('success', response.message);
      reset();
      navigation.navigate('Settings');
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
        <CommonHeader headerText={t('title')} />
        <ThemedSafeArea style={styles.container}>
          <ThemedView style={styles.titleContainer}>
            <ThemedText
              style={styles.title}
              lightColor={theme.colors.neutralDark}>
              {t('shareFeedback')}
            </ThemedText>
            <ThemedText
              lightColor={theme.colors.neutralDark}
              style={styles.subtitle}>
              {t('subtitle')}
            </ThemedText>
          </ThemedView>

          <Controller
            control={control}
            name="feedback"
            rules={{
              required: 'Feedback is required',
            }}
            render={({field: {onChange, value}}) => (
              <ThemedView style={styles.textBoxContainer}>
                <CustomTextAreaInput
                  // label={t('additionalFeedback')}
                  value={value}
                  onChangeText={onChange}
                  placeholder={t('typeYourFeedback')}
                  placeholderTextColor={theme.colors.disabled}
                />
                {errors.feedback && (
                  <ThemedText
                    lightColor={theme.colors.error}
                    style={styles.errorText}>
                    {errors.feedback.message}
                  </ThemedText>
                )}
              </ThemedView>
            )}
          />

          <CustomButton
            title={t('submitFeedback')}
            onPress={handleSubmit(handleFeedbackSubmit)}
            disabled={!isValid}
          />
          <AuthFooter footerText="" handleOnPress={() => null} linkText="" />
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
    flex: 1,
  },
  headerContainer: {
    borderBottomEndRadius: 25,
    borderBottomStartRadius: 25,
  },
  container: {
    flex: 1,
    width: '90%',
    margin: 'auto',
    justifyContent: 'space-around',
    gap: 24,
    marginTop: Platform.OS === 'ios' ? -35 : 0,
  },
  titleContainer: {
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Poppins-SemiBold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    textAlign: 'center',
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

export default FeedbackScreen;
