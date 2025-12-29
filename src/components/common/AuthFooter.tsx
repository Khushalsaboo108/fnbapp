import React from 'react';
import {StyleSheet} from 'react-native';
import ThemedText from '../themed/ThemedText';
import ThemedView from '../themed/ThemedView';
import {useAppTheme} from '../../contexts/ThemeContext';

type TProps = {
  footerText: string;
  linkText: string;
  handleOnPress: () => void;
};

const AuthFooter = ({footerText, linkText, handleOnPress}: TProps) => {
  const {theme} = useAppTheme();

  return (
    <ThemedView style={styles.footer}>
      <ThemedText
        lightColor={theme.colors.neutralDark}
        style={styles.footerText}>
        {footerText}{' '}
        <ThemedText
          lightColor={theme.colors.primary}
          style={styles.link}
          onPress={handleOnPress}>
          {linkText}
        </ThemedText>
      </ThemedText>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  footerText: {
    fontSize: 14,
    textAlign: 'center',
    fontFamily: 'Poppins-Regular',
  },
  link: {
    fontFamily: 'Poppins-SemiBoldItalic',
  },
});

export default AuthFooter;
