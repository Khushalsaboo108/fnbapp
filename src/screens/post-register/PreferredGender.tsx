import React, {useState} from 'react';
import {StyleSheet} from 'react-native';
import ThemedView from '../../components/themed/ThemedView';
import ThemedText from '../../components/themed/ThemedText';
import OptionBox from '../../components/OptionBox';
import CustomButton from '../../components/common/Button';
import ThemedSafeArea from '../../components/themed/ThemedSafeArea';
import {useAppTheme} from '../../contexts/ThemeContext';
import {useTranslation} from 'react-i18next';
import {
  CommonActions,
  NavigationProp,
  ParamListBase,
} from '@react-navigation/native';
import ThemedScrollView from '../../components/themed/ThemedScrollView';
import PostRegisterServices from '../../services/post-register-api.service';
import {HandleApiError, showToast} from '../../utils/functions';
import {PREFERRED_GENDER} from '../../constants/const';

const PreferredGenderScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('preferredGender');
  const [selectedGender, setSelectedGender] = useState<string>('MALE');

  const genders = PREFERRED_GENDER.map(gender => ({
    ...gender,
    label: t(`genders.${gender.key.toLowerCase()}`),
  }));

  const onSubmit = async () => {
    try {
      const response = await PostRegisterServices.selectPreferredGender({
        preferredGender: selectedGender,
      });
      response.message && showToast('success', response.message);
      response &&
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{name: 'EnableLocation'}],
          }),
        );
    } catch (error) {
      HandleApiError(error);
    }
  };

  return (
    <ThemedScrollView lightColor={theme.colors.background}>
      <ThemedSafeArea style={styles.safeArea}>
        <ThemedView style={styles.container}>
          <ThemedView style={styles.textContainer}>
            <ThemedText
              lightColor={theme.colors.neutralDark}
              style={styles.title}>
              {t('preferredGender')}
            </ThemedText>
            <ThemedText
              lightColor={theme.colors.neutralDark}
              style={styles.description}>
              {t('description')}
            </ThemedText>
          </ThemedView>
          <ThemedView style={styles.optionBox}>
            {genders.map(gender => (
              <OptionBox
                key={gender.key}
                text={gender.label}
                isSelected={selectedGender === gender.key}
                onPress={() => setSelectedGender(gender.key)}
              />
            ))}
          </ThemedView>
          <CustomButton title={t('next')} onPress={onSubmit} />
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
    marginBottom: 32,
  },
  container: {
    flex: 1,
    width: '90%',
    gap: 24,
    margin: 'auto',
    justifyContent: 'space-around',
  },
  textContainer: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  title: {
    fontSize: 34,
    fontFamily: 'Poppins-SemiBold',
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    fontFamily: 'Poppins-Medium',
  },
  optionBox: {
    width: '100%',
    gap: 16,
  },
});

export default PreferredGenderScreen;
