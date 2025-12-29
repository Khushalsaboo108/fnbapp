import React from 'react';
import {StyleSheet} from 'react-native';
import ThemedText from '../themed/ThemedText';
import ThemedView from '../themed/ThemedView';
import {useAppTheme} from '../../contexts/ThemeContext';

interface Tprops {
  title: string;
  subTitle: string;
}

const AuthHeader = ({title, subTitle}: Tprops) => {
  const {theme} = useAppTheme();
  return (
    <ThemedView style={styles.content}>
      <ThemedText lightColor={theme.colors.primary} style={styles.title}>
        {title}
      </ThemedText>
      <ThemedText lightColor={theme.colors.neutralDark} style={styles.subtitle}>
        {subTitle}
      </ThemedText>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  content: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 30,
    fontFamily: 'Poppins-Bold',
  },
  subtitle: {
    fontSize: 20,
    textAlign: 'center',
    fontFamily: 'Poppins-SemiBold',
  },
});

export default AuthHeader;
