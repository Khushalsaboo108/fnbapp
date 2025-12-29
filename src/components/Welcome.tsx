import React from 'react';
import {StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import ThemedView from './themed/ThemedView';
import ThemedText from './themed/ThemedText';
import CustomButton from './common/Button';
import ThemedSafeArea from './themed/ThemedSafeArea';
import {useAppTheme} from '../contexts/ThemeContext';
import {useTranslation} from 'react-i18next';
import {
  CommonActions,
  NavigationProp,
  ParamListBase,
} from '@react-navigation/native';
import {APP_RULES} from '../constants/const';
import ThemedScrollView from './themed/ThemedScrollView';

const WelcomeScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('welcome');
  return (
    <ThemedScrollView lightColor={theme.colors.background}>
      <ThemedSafeArea style={styles.safeArea}>
        <ThemedView style={styles.container}>
          <ThemedView style={styles.rulesTitle}>
            <ThemedText
              style={[styles.headerText, {color: theme.colors.neutralDark}]}>
              {t('headerText')}
            </ThemedText>
            <ThemedText style={styles.subText}>{t('subText')}</ThemedText>
          </ThemedView>
          <ThemedView style={styles.rulesContainer}>
            {APP_RULES.map((rule, index) => (
              <ThemedView key={index} style={styles.rule}>
                <ThemedView style={styles.ruleHeader}>
                  <Icon name="check" size={20} color={theme.colors.primary} />
                  <ThemedText
                    style={[
                      styles.ruleTitle,
                      {color: theme.colors.neutralDark},
                    ]}>
                    {t(rule.title)}
                  </ThemedText>
                </ThemedView>
                <ThemedText
                  lightColor={theme.colors.grey}
                  style={styles.ruleDescription}>
                  {t(rule.description)}
                </ThemedText>
              </ThemedView>
            ))}
          </ThemedView>
          <CustomButton
            variant="filled"
            onPress={() =>
              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{name: 'TabLayout'}],
                }),
              )
            }
            title={t('IAgree')}
          />
        </ThemedView>
      </ThemedSafeArea>
    </ThemedScrollView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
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
  rulesTitle: {
    gap: 12,
  },
  contentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    fontSize: 24,
    textAlign: 'center',
    fontFamily: 'Poppins-Bold',
  },
  subText: {
    fontSize: 16,
    color: '#828693',
    fontWeight: '600',
    textAlign: 'center',
    fontFamily: 'Poppins-SemiBold',
  },
  rulesContainer: {
    gap: 24,
  },
  rule: {
    flexDirection: 'column',
    gap: 4,
  },
  ruleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ruleTitle: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    opacity: 0.9,
  },
  ruleDescription: {
    fontSize: 14,
    letterSpacing: 0.5,
    lineHeight: 22,
    fontFamily: 'Poppins-SemiBold',
  },
});

export default WelcomeScreen;
