import React, {useState} from 'react';
import {StyleSheet} from 'react-native';
import {useTranslation} from 'react-i18next';
import ThemedView from '../../components/themed/ThemedView';
import OptionBox from '../../components/OptionBox';
import CustomButton from '../../components/common/Button';
import ThemedText from '../../components/themed/ThemedText';
import ThemedSafeArea from '../../components/themed/ThemedSafeArea';
import {useAppTheme} from '../../contexts/ThemeContext';
import {useLoadingDialog} from '../../contexts/LoadingContext';
import {
  CommonActions,
  NavigationProp,
  ParamListBase,
} from '@react-navigation/native';
import PostRegisterServices from '../../services/post-register-api.service';
import {HandleApiError, showToast} from '../../utils/functions';
import {useAuth} from '../../contexts/AuthContext';

const RolesScreen = ({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) => {
  const auth = useAuth();
  const {theme} = useAppTheme();
  const loadingDialog = useLoadingDialog();
  const {t} = useTranslation('roles');
  const [selectedOption, setSelectedOption] = useState<string>('CUSTOMER');

  const onSubmit = async () => {
    try {
      loadingDialog.show();
      const response = await PostRegisterServices.selectRole({
        role: selectedOption,
      });
      response.message && showToast('success', response.message);
      response &&
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{name: 'ProfileDetails'}],
          }),
        );
    } catch (error) {
      HandleApiError(error);
    } finally {
      loadingDialog.hide();
    }
  };

  return (
    <ThemedSafeArea lightColor={theme.colors.background}>
      <ThemedView style={styles.container}>
        <ThemedText lightColor={theme.colors.neutralDark} style={styles.title}>
          {t('iAmA')}
        </ThemedText>
        <ThemedView style={styles.optionBox}>
          <OptionBox
            text={t('fnbEntertainer')}
            isSelected={selectedOption === 'ENTERTAINER'}
            onPress={() => setSelectedOption('ENTERTAINER')}
          />
          <OptionBox
            text={t('nightlifeEnthusiast')}
            isSelected={selectedOption === 'CUSTOMER'}
            onPress={() => setSelectedOption('CUSTOMER')}
          />
        </ThemedView>
        <CustomButton
          title={t('continue')}
          variant="filled"
          onPress={onSubmit}
          onLongPress={auth.signOut}
        />
      </ThemedView>
    </ThemedSafeArea>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '90%',
    gap: 24,
    margin: 'auto',
    justifyContent: 'space-around',
  },
  title: {
    fontSize: 34,
    fontFamily: 'Poppins-SemiBold',
  },
  optionBox: {
    gap: 16,
  },
});

export default RolesScreen;
