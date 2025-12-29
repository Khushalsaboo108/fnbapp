import React from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  TouchableOpacityProps,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import ThemedText from './themed/ThemedText';
import {useAppTheme} from '../contexts/ThemeContext';

type OptionBoxProps = TouchableOpacityProps & {
  text: string;
  isSelected: boolean;
};

const OptionBox = ({text, isSelected, ...rest}: OptionBoxProps) => {
  const {theme} = useAppTheme();

  return (
    <TouchableOpacity
      style={[
        styles.optionBox,
        {
          backgroundColor: isSelected
            ? theme.colors.primary
            : theme.colors.surface,
        },
      ]}
      {...rest}>
      <ThemedText
        lightColor={isSelected ? theme.colors.surface : theme.colors.onSurface}
        style={[styles.optionText, isSelected && styles.selectedOptionText]}>
        {text}
      </ThemedText>
      {isSelected && (
        <Icon name="check" size={20} color={theme.colors.surface} />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  optionBox: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 64,
    paddingHorizontal: 20,
    borderRadius: 16,
  },
  optionText: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    verticalAlign: 'middle',
    width: '80%',
  },
  selectedOptionText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },
});

export default OptionBox;
