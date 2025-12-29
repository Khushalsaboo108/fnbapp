import React, {useState, useEffect} from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import ThemedText from '../../components/themed/ThemedText';
import ThemedView from '../../components/themed/ThemedView';
import CustomTextInput from '../../components/common/Input';
import {Controller, useForm} from 'react-hook-form';
import CustomButton from '../../components/common/Button';
import ThemedSafeArea from '../../components/themed/ThemedSafeArea';
import {useAppTheme} from '../../contexts/ThemeContext';
import {useTranslation} from 'react-i18next';
import ThemedScrollView from '../../components/themed/ThemedScrollView';
import {
  CommonActions,
  NavigationProp,
  ParamListBase,
} from '@react-navigation/native';
import ImagePickerDialog from '../../components/ImagePicker';
import CustomDropdown from '../../components/common/Dropdown';
import {MAX_USER_AGE, MIN_USER_AGE, USER_GENDER} from '../../constants/const';
import {TouchableWithoutFeedback} from 'react-native-gesture-handler';
import {useLoadingDialog} from '../../contexts/LoadingContext';
import {TImageFileData, TCombinedImage} from '../../types/image.type';
import PostRegisterServices from '../../services/post-register-api.service';
import {HandleApiError, createFormData, showToast} from '../../utils/functions';
import {
  CalendarIcon,
  CameraButtonIcon,
  DummyProfileIcon,
} from '../../assets/images';
import DateTimePickerDialog from '../../components/common/DateTimePicker';
import {getSiwaData, removeSiwaData} from '../../utils/siwa-storage';

type TFormData = {
  profile?: TImageFileData | null;
  firstName: string;
  lastName: string;
  gender: string | null;
  dob: Date;
};

const ProfileDetailsScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('profile');
  const [isDatePickerVisible, setIsDatePickerVisible] =
    useState<boolean>(false);
  const [visible, setVisible] = useState(false);
  const loadingDialog = useLoadingDialog();

  const [isAppleSignup, setIsAppleSignup] = useState(false);

  const currentDate = new Date();
  const maxDate = new Date();
  maxDate.setFullYear(currentDate.getFullYear() - MIN_USER_AGE);
  const minDate = new Date();
  minDate.setFullYear(currentDate.getFullYear() - MAX_USER_AGE);

  const defaultDate = currentDate > minDate ? maxDate : currentDate;

  const {
    control,
    handleSubmit,
    setValue,
    formState: {errors},
  } = useForm<TFormData>({
    defaultValues: {
      firstName: '',
      lastName: '',
      gender: null,
      dob: defaultDate,
    },
  });

  useEffect(() => {
    const loadSiwaData = async () => {
      const siwaData = await getSiwaData();

      console.log('LOG: ProfileDetailsScreen loading SiwA data:', siwaData);

      if (siwaData?.isAppleSignup) {
        setIsAppleSignup(true);

        if (siwaData.firstName) {
          setValue('firstName', siwaData.firstName);
          console.log('LOG: Prefilled firstName:', siwaData.firstName);
        }
        if (siwaData.lastName) {
          setValue('lastName', siwaData.lastName);
          console.log('LOG: Prefilled lastName:', siwaData.lastName);
        }

        await removeSiwaData();
        console.log('LOG: SiwA data cleared from storage.');
      }
    };

    loadSiwaData();
  }, []);

  const onSubmit = async (formData: TFormData) => {
    try {
      loadingDialog.show();
      const formDataToSend = {
        ...formData,
        gender: formData.gender,
        profile: formData.profile === null ? '' : formData.profile,
      };

      const fd = createFormData(formDataToSend);
      const response = await PostRegisterServices.completeProfile(fd);
      response.message && showToast('success', response.message);
      response &&
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{name: 'PreferredGender'}],
          }),
        );
    } catch (error) {
      HandleApiError(error);
    } finally {
      loadingDialog.hide();
    }
  };

  const capitalizeFirst = (text: string) => {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1);
  };

  return (
    <KeyboardAvoidingView
      style={styles.navigation}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ThemedScrollView lightColor={theme.colors.background}>
        <ThemedSafeArea style={styles.safeArea}>
          <ThemedView style={styles.container}>
            <ThemedText
              lightColor={theme.colors.neutralDark}
              style={styles.title}>
              {t('title')}
            </ThemedText>
            <Controller
              control={control}
              name="profile"
              render={({field: {value}}) => (
                <ThemedView style={styles.textBoxContainer}>
                  <ThemedView style={styles.profileImageContainer}>
                    <Image
                      source={
                        value && value.path
                          ? {uri: value.path}
                          : DummyProfileIcon
                      }
                      style={styles.profileImage}
                    />
                    <TouchableOpacity
                      style={styles.cameraIconContainer}
                      onPress={() => {
                        setVisible(true);
                      }}>
                      <Image
                        source={CameraButtonIcon}
                        resizeMode="contain"
                        style={styles.cameraIconImage}
                      />
                    </TouchableOpacity>
                    <ImagePickerDialog
                      visible={visible}
                      onDismiss={() => setVisible(false)}
                      onProfilePictureChange={(
                        newImage: TCombinedImage | null | undefined,
                      ) => {
                        setValue('profile', newImage as TImageFileData | null);
                      }}
                      removeOptionDisabled={!value}
                      profilePictureSelected={true}
                    />
                  </ThemedView>
                  {errors.profile && (
                    <ThemedText
                      lightColor={theme.colors.error}
                      style={[styles.errorText, styles.textCenter]}>
                      {errors.profile.message}
                    </ThemedText>
                  )}
                </ThemedView>
              )}
            />
            <ThemedView style={styles.content}>
              <Controller
                control={control}
                name="firstName"
                rules={{
                  required: isAppleSignup
                    ? undefined
                    : 'First name is required',
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <ThemedView style={styles.textBoxContainer}>
                    <CustomTextInput
                      placeholder={t('firstNamePlaceholder')}
                      value={value}
                      onBlur={onBlur}
                      autoCapitalize="none"
                      onChangeText={text => onChange(capitalizeFirst(text))}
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
                rules={{
                  required: isAppleSignup ? undefined : 'Last name is required',
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <ThemedView style={styles.textBoxContainer}>
                    <CustomTextInput
                      placeholder={t('lastNamePlaceholder')}
                      value={value}
                      onBlur={onBlur}
                      autoCapitalize="none"
                      onChangeText={text => onChange(capitalizeFirst(text))}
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
              <Controller
                name="gender"
                control={control}
                render={({field: {onChange, value}}) => (
                  <ThemedView style={styles.textBoxContainer}>
                    <CustomDropdown
                      data={USER_GENDER}
                      value={value}
                      onChange={onChange}
                      placeholder="Select your gender"
                    />
                  </ThemedView>
                )}
              />
              <Controller
                name="dob"
                control={control}
                rules={{required: 'Date of birth is required'}}
                render={({field: {onChange, value}}) => (
                  <ThemedView style={styles.textBoxContainer}>
                    <TouchableWithoutFeedback
                      onPress={() => setIsDatePickerVisible(true)}
                      style={[
                        styles.datePickerButton,
                        {
                          backgroundColor: theme.colors.neutralLight,
                        },
                        isDatePickerVisible && {
                          borderColor: theme.colors.primary,
                        },
                      ]}>
                      <Image
                        source={CalendarIcon}
                        style={styles.datePickerIcon}
                      />
                      <ThemedText
                        lightColor={theme.colors.primary}
                        style={styles.datePickerText}>
                        {value
                          ? value.toLocaleDateString('en-GB', {
                              year: 'numeric',
                              month: '2-digit',
                              day: '2-digit',
                            })
                          : t('birthDay')}
                      </ThemedText>
                      <DateTimePickerDialog
                        mode={'date'}
                        isFocused={isDatePickerVisible}
                        setIsFocused={setIsDatePickerVisible}
                        date={value || defaultDate}
                        onChange={onChange}
                        minDate={minDate}
                        maxDate={maxDate}
                      />
                    </TouchableWithoutFeedback>
                    {errors.dob && (
                      <ThemedText
                        lightColor={theme.colors.error}
                        style={styles.errorText}>
                        {errors.dob.message}
                      </ThemedText>
                    )}
                  </ThemedView>
                )}
              />
            </ThemedView>
            <CustomButton
              title={t('confirm')}
              onPress={handleSubmit(onSubmit)}
            />
          </ThemedView>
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
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    marginBottom: 32,
  },
  backButtonContainer: {
    width: '100%',
    alignItems: 'flex-start',
  },
  container: {
    flex: 1,
    width: '90%',
    gap: 24,
    margin: 'auto',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  title: {
    fontSize: 34,
    textAlign: 'center',
    fontFamily: 'Poppins-SemiBold',
  },
  textBoxContainer: {
    gap: 8,
  },
  textCenter: {
    paddingLeft: 0,
  },
  errorText: {
    width: '100%',
    paddingLeft: 20,
    margin: 'auto',
    fontFamily: 'Poppins-Regular',
  },
  profileImageContainer: {
    width: 120,
    height: 120,
    margin: 'auto',
    padding: 12,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 25,
  },
  cameraIconContainer: {
    position: 'absolute',
  },
  cameraIconImage: {
    width: 48,
    height: 48,
  },
  content: {
    width: '100%',
    gap: 24,
  },
  datePickerButton: {
    height: 64,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    flexDirection: 'row',
    gap: 24,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  datePickerIcon: {
    height: 24,
    width: 24,
    resizeMode: 'contain',
  },
  datePickerText: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
  },
});

export default ProfileDetailsScreen;
