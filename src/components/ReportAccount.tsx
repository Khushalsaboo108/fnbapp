import React, {useState} from 'react';
import {KeyboardAvoidingView, Platform, StyleSheet} from 'react-native';
import {useForm, Controller} from 'react-hook-form';
import {RadioButton, Text} from 'react-native-paper';
import CommonHeader from './common/CommonHeader';
import CustomButton from './common/Button';
import ThemedScrollView from './themed/ThemedScrollView';
import ThemedSafeArea from './themed/ThemedSafeArea';
import {useAppTheme} from '../contexts/ThemeContext';
import {ReportServices} from '../services/report-api.service';
import ThemedText from './themed/ThemedText';
import CustomTextAreaInput from './common/TextAreaInput';
import {useTranslation} from 'react-i18next';
import ThemedView from './themed/ThemedView';
import {
  NavigationProp,
  ParamListBase,
  RouteProp,
  useRoute,
} from '@react-navigation/native';
import {showToast} from '../utils/functions';

type TRouteProp = RouteProp<
  {
    HomeLayout: undefined;
    ReportAccount: {
      userId: string;
    };
  },
  'ReportAccount'
>;

type TFormData = {
  against: string;
  report?: string;
};

const ReportAccount = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('reportAccount');
  const {control, handleSubmit, reset} = useForm<TFormData>();
  const route = useRoute<TRouteProp>();
  const {userId} = route?.params;
  const [customReport, setCustomReport] = useState('');
  const [isRadioButtonSelected, setIsRadioButtonSelected] = useState(false);

  const radioButtons = [
    {value: 'first', label: t('spamScam')},
    {value: 'second', label: t('harassment')},
    {value: 'third', label: t('hacked')},
    {value: 'fourth', label: t('somethingElse')},
  ];

  const onSubmit = async (formData: TFormData) => {
    try {
      const reportLabel =
        formData.against === 'fourth'
          ? customReport || 'Default report'
          : radioButtons.find(button => button.value === formData.against)
              ?.label || 'Default report';
      const submissionData = {against: userId, report: reportLabel};
      const response = await ReportServices.reportUserAccount(submissionData);
      reset();
      setCustomReport('');
      setIsRadioButtonSelected(false);
      if (response?.message) {
        showToast('success', response.message);
      }
      navigation.goBack();
    } catch (error) {
      console.error(error);
      showToast('error', 'Something went wrong.');
    }
  };

  const handleRadioButtonChange = (value: string) => {
    setIsRadioButtonSelected(!!value);
  };

  return (
    <KeyboardAvoidingView
      style={styles.navigation}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ThemedScrollView lightColor={theme.colors.background}>
        <CommonHeader headerText={t('reportAccountHeader')} />
        <ThemedSafeArea style={styles.safeArea}>
          <ThemedText
            style={styles.title}
            lightColor={theme.colors.neutralDark}>
            {t('reportPrompt')}
            {/* Let us know why you're reporting this user */}
          </ThemedText>

          <ThemedView style={styles.radioGroup}>
            <Controller
              control={control}
              name="against"
              defaultValue=""
              render={({field: {onChange, value}}) => (
                <>
                  {radioButtons.map(button => (
                    <ThemedView
                      key={button.value}
                      style={styles.radioButtonContainer}>
                      <ThemedText style={styles.radioLabel}>
                        {button.label}
                      </ThemedText>

                      <ThemedView
                        style={[
                          styles.radioButtonWrapper,
                          Platform.OS === 'ios' && {
                            borderColor: theme.colors.primary,
                            borderWidth: 1,
                            borderRadius: 50,
                          },
                        ]}>
                        <RadioButton
                          value={button.value}
                          status={
                            value === button.value ? 'checked' : 'unchecked'
                          }
                          onPress={() => {
                            onChange(button.value);
                            handleRadioButtonChange(button.value);
                          }}
                          color={theme.colors.primary}
                        />
                      </ThemedView>
                    </ThemedView>
                  ))}
                  {value === 'fourth' && (
                    <CustomTextAreaInput
                      placeholder="Please describe..."
                      value={customReport}
                      onChangeText={setCustomReport}
                      autoFocus={true}
                      placeholderTextColor={theme.colors.disabled}
                    />
                  )}
                </>
              )}
            />
            <CustomButton
              style={styles.submitButton}
              title={t('confirmButton')}
              onPress={handleSubmit(onSubmit)}
              disabled={!isRadioButtonSelected}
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
    flex: 1,
    width: '90%',
    margin: 'auto',
  },
  title: {
    fontSize: 24,
    fontFamily: 'Poppins-SemiBold',
    textAlign: 'center',
    lineHeight: 35,
    marginBottom: 32,
  },
  radioGroup: {
    marginBottom: 20,
  },
  radioButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  radioButtonWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },  
  radioLabel: {
    flex: 1,
    fontSize: 20,
    color: '#333',
    fontFamily: 'Poppins-Medium',
  },
  textBox: {
    borderWidth: 0,
    height: 150,
    borderRadius: 24,
  },
  submitButton: {
    marginTop: 60,
  },
});

export default ReportAccount;
