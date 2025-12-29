import React, {useEffect, useState} from 'react';
import {KeyboardAvoidingView, Platform, StyleSheet} from 'react-native';
import useSWR from 'swr';
import CommonHeader from './common/CommonHeader';
import ThemedScrollView from './themed/ThemedScrollView';
import ThemedSafeArea from './themed/ThemedSafeArea';
import {useAppTheme} from '../contexts/ThemeContext';
import {Divider, List} from 'react-native-paper';
import ThemedView from './themed/ThemedView';
import {SwrConf} from '../configs/swr-fetcher';
import {useLoadingDialog} from '../contexts/LoadingContext';
import CustomButton from './common/Button';
import {Controller, useForm} from 'react-hook-form';
import {FAQServices} from '../services/faq-api.service';
import CustomTextAreaInput from './common/TextAreaInput';
import AuthFooter from './common/AuthFooter';
import ThemedText from './themed/ThemedText';
import {HandleApiError, showToast} from '../utils/functions';
import {useTranslation} from 'react-i18next';

type TFormData = {
  question: string;
};

const HelpCenter = () => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('helpCenter');
  const loadingDialog = useLoadingDialog();
  const [expanded, setExpanded] = useState<number[]>([]);

  const {
    control,
    handleSubmit,
    reset,
    formState: {errors},
  } = useForm<TFormData>();

  const {data: faqData, isLoading: faqIsLoading} = useSWR(
    SwrConf.FAQ.list.key,
    SwrConf.FAQ.list.fetcher,
    SwrConf.FAQ.list.config,
  );

  const handlePress = (index: number) => {
    setExpanded(prevExpanded =>
      prevExpanded.includes(index)
        ? prevExpanded.filter(i => i !== index)
        : [...prevExpanded, index],
    );
  };

  const onSubmit = async (data: TFormData) => {
    try {
      const response = await FAQServices.askFAQ(data);
      response.message && showToast('success', response.message);
      response.message && reset();
    } catch (error) {
      HandleApiError(error);
    }
  };

  useEffect(() => {
    if (faqIsLoading) {
      loadingDialog.show();
    } else {
      loadingDialog.hide();
    }
  }, [faqIsLoading, loadingDialog]);

  return (
    <KeyboardAvoidingView
      style={styles.navigation}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ThemedScrollView lightColor={theme.colors.background}>
        <CommonHeader headerText={t('helpCenter')} />
        <ThemedSafeArea style={styles.safeArea}>
          <List.Section style={styles.listContainer}>
            {faqData?.data?.map((item, index) => (
              <>
                <ThemedView key={index} style={styles.accordionContainer}>
                  <List.Accordion
                    style={[styles.accordion]}
                    titleStyle={styles.titleText}
                    rippleColor={'transparent'}
                    titleNumberOfLines={5}
                    title={item.question}
                    expanded={expanded.includes(index)}
                    onPress={() => handlePress(index)}>
                    <List.Item
                      title={''}
                      titleStyle={styles.displayNone}
                      description={item.answer}
                      descriptionStyle={styles.itemText}
                      descriptionNumberOfLines={10}
                    />
                  </List.Accordion>
                </ThemedView>
                <Divider bold style={{backgroundColor: theme.colors.grey}} />
              </>
            ))}
          </List.Section>
          <Controller
            control={control}
            name="question"
            rules={{required: t('errorQuestion')}}
            render={({field: {onChange, onBlur, value}}) => (
              <ThemedView style={styles.textBoxContainer}>
                <CustomTextAreaInput
                  placeholder={t('askYourQuestion')}
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                />
                {errors.question && (
                  <ThemedText
                    lightColor={theme.colors.error}
                    style={styles.errorText}>
                    {errors.question.message}
                  </ThemedText>
                )}
              </ThemedView>
            )}
          />
          <CustomButton title={t('submit')} onPress={handleSubmit(onSubmit)} />
          <AuthFooter footerText="" linkText="" handleOnPress={() => null} />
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
    width: '90%',
    margin: 'auto',
    // gap: 28,
    marginTop: Platform.OS === 'ios' ? -35 : 0,
  },
  listContainer: {
    gap: 16,
  },
  accordionContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  accordion: {
    fontFamily: 'Poppins-SemiBold',
    backgroundColor: 'white',
  },
  itemText: {
    fontSize: 18,
    fontFamily: 'Poppins-Regular',
    flexWrap: 'wrap',
  },
  titleText: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    flexWrap: 'wrap',
    padding: 0,
  },
  displayNone: {
    display: 'none',
  },
  textBoxContainer: {
    gap: 8,
    marginBottom: 24,
  },
  errorText: {
    width: '100%',
    paddingLeft: 20,
    margin: 'auto',
    fontFamily: 'Poppins-Regular',
  },
});

export default HelpCenter;
