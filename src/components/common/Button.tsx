import React from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  TouchableOpacityProps,
} from 'react-native';
import ThemedText from '../themed/ThemedText';
import {useAppTheme} from '../../contexts/ThemeContext';

type CustomButtonProps = TouchableOpacityProps & {
  title: string;
  variant?: 'filled' | 'outlined';
  disabled?: boolean;
};

const CustomButton = ({
  title,
  variant = 'filled',
  disabled,
  style,
  ...props
}: CustomButtonProps) => {
  const {theme} = useAppTheme();
  return (
    <TouchableOpacity
      disabled={disabled}
      style={[
        styles.button,
        disabled && styles.disabled,
        variant === 'outlined' && {
          ...styles.buttonOutlined,
          borderColor: theme.colors.primary,
        },
        variant === 'filled' && {backgroundColor: theme.colors.primary},
        style,
      ]}
      {...props}>
      <ThemedText
        style={[
          styles.buttonText,
          variant === 'outlined' && {color: theme.colors.primary},
          variant === 'filled' && {color: theme.colors.neutralLight},
        ]}>
        {title}
      </ThemedText>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 56,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  buttonText: {
    fontSize: 20,
    fontFamily: 'Poppins-SemiBold',
  },
  buttonOutlined: {
    borderWidth: 1,
  },
  disabled: {opacity: 0.5},
});

export default CustomButton;
