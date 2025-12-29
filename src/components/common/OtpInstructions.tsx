import React from 'react';
import {StyleSheet} from 'react-native';
import {useAppTheme} from '../../contexts/ThemeContext';
import ThemedText from '../themed/ThemedText';
import ThemedView from '../themed/ThemedView';

interface OtpInstructionsProps {
  text: string;
  subText: string;
}

const OtpInstructions = ({text, subText}: OtpInstructionsProps) => {
  const {theme} = useAppTheme();
  return (
    <ThemedView style={styles.container}>
    <ThemedText
      style={[styles.instructions, {color: theme.colors.neutralDark}]}>
      {text}
    </ThemedText>
    <ThemedText
    style={[styles.subInstructions, {color: theme.colors.neutralDark}]}>
    {subText}
  </ThemedText>
  </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  instructions: {
    fontSize: 18,
    textAlign: 'center',
    fontFamily: 'Poppins-Regular',
  },
  subInstructions: {
    fontSize: 16,
    textAlign: 'center',
    fontFamily: 'Poppins-Regular',
    marginTop: 50,
  },
});

export default OtpInstructions;
