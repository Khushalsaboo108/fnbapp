import React, {useEffect, useState} from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import {useForm, Controller} from 'react-hook-form';
import CustomButton from '../../../../components/common/Button';
import ThemedView from '../../../../components/themed/ThemedView';
import useSWR, {mutate} from 'swr';
import UserServices from '../../../../services/user-api.service';
import {SwrConf} from '../../../../configs/swr-fetcher';
import {useTranslation} from 'react-i18next';
import CustomTextInput from '../../../../components/common/Input';
import ThemedScrollView from '../../../../components/themed/ThemedScrollView';
import {useAppTheme} from '../../../../contexts/ThemeContext';
import {PHONEREGEX} from '../../../../constants/const';
import {HandleApiError, showToast} from '../../../../utils/functions';
import {useLoadingDialog} from '../../../../contexts/LoadingContext';
import CustomTextAreaInput from '../../../../components/common/TextAreaInput';
import ThemedText from '../../../../components/themed/ThemedText';
import ThemedSafeArea from '../../../../components/themed/ThemedSafeArea';
import AuthFooter from '../../../../components/common/AuthFooter';
import {NavigationProp, ParamListBase} from '@react-navigation/native';
import {TPrompt} from '../../../../types/prompt-api.type';

type ProfileFormData = {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  about: string;
};

const DetailsContent = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('profile');
  const loadingDialog = useLoadingDialog();
  const [isFormModified, setIsFormModified] = useState(false);
  const [filteredPrompt, setFilteredPrompt] = useState<TPrompt | null>(null);

  const {data: User} = useSWR(
    SwrConf.User.profile.key,
    SwrConf.User.profile.fetcher,
    SwrConf.User.profile.config,
  );

  const {data: UserPrompts} = useSWR(
    User ? SwrConf.Prompts.getUserPrompts(User._id).key : null,
    User ? SwrConf.Prompts.getUserPrompts(User._id).fetcher : null,
  );

  const {data: promptQuestions} = useSWR(
    SwrConf.Prompts.list.key,
    SwrConf.Prompts.list.fetcher,
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: {errors},
    watch,
  } = useForm<ProfileFormData>();

  const {data: profileData} = useSWR(
    SwrConf.User.profile.key,
    SwrConf.User.profile.fetcher,
    SwrConf.User.profile.config,
  );

  const [originalValues, setOriginalValues] = useState<ProfileFormData | null>(
    null,
  );

  const currentValues = watch();

  const onSubmit = async (formData: ProfileFormData) => {
    try {
      loadingDialog.show();
      console.log('Submitting data:', formData);
      const response = await UserServices.updateProfile(formData);
      if (response.message) {
        showToast('success', response.message);
        reset(formData);
        setOriginalValues(formData);
        mutate(SwrConf.User.profile.key);
      }
    } catch (err) {
      HandleApiError(err);
    } finally {
      loadingDialog.hide();
    }
  };

  useEffect(() => {
    if (UserPrompts && promptQuestions) {
      const answeredPromptIds = UserPrompts.data.map(
        userPrompt => userPrompt.promptId._id,
      );
      const unansweredPrompts = promptQuestions.data.filter(
        prompt => !answeredPromptIds.includes(prompt._id),
      );
      setFilteredPrompt(
        unansweredPrompts.length > 0 ? unansweredPrompts[0] : null,
      );
    }
  }, [UserPrompts, promptQuestions]);

  useEffect(() => {
    if (profileData) {
      const initialValues = {
        firstName: profileData.firstName || '',
        lastName: profileData.lastName || '',
        phoneNumber: profileData.phoneNumber || '',
        about: profileData.about || '',
      };
      setOriginalValues(initialValues);
      reset(initialValues);
    }
  }, [profileData, reset]);

  useEffect(() => {
    if (originalValues) {
      const isModified =
        JSON.stringify(currentValues) !== JSON.stringify(originalValues);
      setIsFormModified(isModified);
    }
  }, [currentValues, originalValues]);

  return (
    <KeyboardAvoidingView
      style={styles.navigation}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ThemedScrollView lightColor={theme.colors.background}>
        <ThemedSafeArea edges={['bottom']} style={styles.container}>
          <Controller
            control={control}
            name="firstName"
            rules={{required: t('validation.firstNameRequired')}}
            render={({field: {onChange, onBlur, value}}) => (
              <ThemedView style={styles.textBoxContainer}>
                <CustomTextInput
                  placeholder={t('label.firstName')}
                  placeholderTextColor={theme.colors.disabled}
                  autoCapitalize={'none'}
                  label={t('label.firstName')}
                  value={value}
                  onChangeText={text => onChange(text)}
                  onBlur={onBlur}
                />
                {errors.firstName && (
                  <ThemedText
                    lightColor={theme.colors.error}
                    style={styles.errorText}>
                    {errors.firstName.message}
                  </ThemedText>
                )}
              </ThemedView>
            )}
          />

          <Controller
            control={control}
            name="lastName"
            rules={{required: t('validation.lastNameRequired')}}
            render={({field: {onChange, onBlur, value}}) => (
              <ThemedView style={styles.textBoxContainer}>
                <CustomTextInput
                  placeholder={t('label.lastName')}
                  placeholderTextColor={theme.colors.disabled}
                  autoCapitalize={'none'}
                  label={t('label.lastName')}
                  value={value}
                  onChangeText={text => onChange(text)}
                  onBlur={onBlur}
                />
                {errors.lastName && (
                  <ThemedText
                    lightColor={theme.colors.error}
                    style={styles.errorText}>
                    {errors.lastName.message}
                  </ThemedText>
                )}
              </ThemedView>
            )}
          />

          {/* <Controller
            control={control}
            name="phoneNumber"
            rules={{
              pattern: {
                value: PHONEREGEX,
                message: t('validation.phoneNumberInvalid'),
              },
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <ThemedView style={styles.textBoxContainer}>
                <CustomTextInput
                  placeholder={t('label.phoneNumber')}
                  placeholderTextColor={theme.colors.disabled}
                  label={t('label.phoneNumber')}
                  isOptional={true}
                  value={value}
                  onChangeText={text => onChange(text)}
                  keyboardType="phone-pad"
                  onBlur={onBlur}
                />
                {errors.phoneNumber && (
                  <ThemedText
                    lightColor={theme.colors.error}
                    style={styles.errorText}>
                    {errors.phoneNumber.message}
                  </ThemedText>
                )}
              </ThemedView>
            )}
          /> */}

          <CustomTextInput
            label={t('label.dateOfBirth')}
            value={
              profileData?.dateOfBirth
                ? new Date(profileData.dateOfBirth).toISOString().split('T')[0]
                : ''
            }
            editable={false}
            disabled
          />

          <CustomTextInput
            label={t('label.email')}
            value={profileData?.email}
            editable={false}
            disabled
          />

          {filteredPrompt ? (
            <>
              <ThemedView style={styles.labelContainer}>
                <ThemedText
                  lightColor={theme.colors.neutralDark}
                  style={styles.label}>
                  {t('label.addPrompt')}
                </ThemedText>
              </ThemedView>

              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('EditPrompt', {
                    promptId: filteredPrompt._id,
                    promptQuestion: filteredPrompt.prompt,
                    method: 'create',
                    sampleAnswer: filteredPrompt.answer,
                  })
                }>
                <ThemedView
                  style={[
                    styles.card,
                    {
                      borderColor: theme.colors.primary,
                      backgroundColor: theme.colors.neutralLight,
                    },
                  ]}>
                  <ThemedText
                    numberOfLines={4}
                    ellipsizeMode="tail"
                    lightColor={theme.colors.neutralDark}
                    style={styles.promptText}>
                    {filteredPrompt.prompt}
                  </ThemedText>
                </ThemedView>
              </TouchableOpacity>
            </>
          ) : (
            <ThemedView style={styles.noPromptsContainer}>
              <ThemedText
                lightColor={theme.colors.neutralDark}
                style={styles.noPromptsText}>
                {t('Great Job! You have completed all the Prompts for now.')}
              </ThemedText>
            </ThemedView>
          )}
        </ThemedSafeArea>
        <CustomButton
          title={t('saveChanges')}
          onPress={handleSubmit(onSubmit)}
          disabled={!isFormModified}
          style={styles.button}
        />
        <AuthFooter footerText="" linkText="" handleOnPress={() => null} />
      </ThemedScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  navigation: {
    flex: 1,
  },
  container: {
    width: '100%',
    gap: 24,
  },
  textBoxContainer: {
    gap: 8,
  },
  button: {
    marginBottom: Platform.OS === 'ios' ? 30 : 20,
  },
  errorText: {
    width: '100%',
    paddingLeft: 20,
    fontFamily: 'Poppins-Regular',
  },
  card: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 10,
    padding: 12,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  promptText: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    textAlign: 'center',
    lineHeight: 22,
  },
  labelContainer: {
    flexDirection: 'row',
    width: '90%',
    alignItems: 'center',
    paddingLeft: 10,
  },
  label: {
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
  },
  noPromptsContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  noPromptsText: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default DetailsContent;
