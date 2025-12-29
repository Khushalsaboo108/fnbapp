import React from 'react';
import {TouchableOpacity, StyleSheet} from 'react-native';
import {useAppTheme} from '../../contexts/ThemeContext';
import ThemedText from '../themed/ThemedText';

interface SkipButtonProps {
  onPress: () => void;
}

const SkipButton = ({onPress}: SkipButtonProps) => {
  const {theme} = useAppTheme();
  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <ThemedText
        lightColor={theme.colors.primary}
        style={styles.skipButtonText}>
        Skip
      </ThemedText>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginRight: 12,
    // marginTop: 32,
    height: 50,
    // flex: 1,
  },
  skipButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
  },
});

export default SkipButton;
