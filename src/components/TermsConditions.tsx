import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ScrollView,
} from 'react-native';
import ThemedSafeArea from '../components/themed/ThemedSafeArea';
import CommonHeader from '../components/common/CommonHeader';
import ThemedText from '../components/themed/ThemedText';
import ThemedView from '../components/themed/ThemedView';
import {useAppTheme} from '../contexts/ThemeContext';
import {useTranslation} from 'react-i18next';

const TermsConditions = () => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('legal');

  const terms = t('terms', {returnObjects: true}) as {
    title: string;
    body: string;
  }[];

  return (
    <KeyboardAvoidingView
      style={{flex: 1}}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ThemedView style={{flex: 1}} lightColor={theme.colors.background}>
        <CommonHeader headerText={t('terms_heading')} />
      <ScrollView style={{flex: 1}} showsVerticalScrollIndicator={false}>
        <ThemedSafeArea style={styles.safeArea}>
          {terms.map((item, index) => (
            <ThemedView key={index} style={styles.section}>
              <ThemedText style={styles.title} lightColor={theme.colors.primary}>
                {item.title}
              </ThemedText>
              <ThemedText style={styles.body} lightColor={theme.colors.neutralDark}>
                {item.body}
              </ThemedText>
            </ThemedView>
          ))}
        </ThemedSafeArea>
      </ScrollView>
      </ThemedView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    width: '90%',
    margin: 'auto',
    gap: 20,
    paddingBottom: Platform.OS === 'ios' ? 70 : 40,
    marginTop: Platform.OS === 'ios' ? -30 : 0,
  },
  section: {
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
  },
  body: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    lineHeight: 24,
  },
});

export default TermsConditions;
