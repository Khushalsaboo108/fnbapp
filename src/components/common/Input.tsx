/* eslint-disable react/no-unstable-nested-components */
import React, {useState} from 'react';
import {StyleSheet, Keyboard} from 'react-native';
import {TextInput, TextInputProps} from 'react-native-paper';
import ThemedText from '../themed/ThemedText';
import ThemedView from '../themed/ThemedView';
import {useAppTheme} from '../../contexts/ThemeContext';
import Icon from 'react-native-vector-icons/Feather';
import LabelIcon from 'react-native-vector-icons/FontAwesome6';
// import PasswordStrengthMeter from './PasswordStrengthMeter';

type CustomTextInputProps = TextInputProps & {
  label?: string;
  labelIcon?: string;
  onBlur?: () => void;
  secureTextEntry?: boolean;
  isOptional?: boolean;
  bordered?: boolean;
  showPasswordStrengthMeter?: boolean;
  disabled?: boolean;
};

const CustomTextInput = ({
  label,
  labelIcon,
  isOptional,
  style,
  onBlur,
  secureTextEntry,
  bordered,
  // showPasswordStrengthMeter,
  disabled,
  ...rest
}: CustomTextInputProps) => {
  const {theme} = useAppTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(true);

  return (
    <ThemedView style={[styles.container, disabled && styles.disabled]}>
      {label && (
        <ThemedView style={styles.labelContainer}>
          {labelIcon && (
            <LabelIcon
              name={labelIcon}
              size={16}
              color={theme.colors.primary}
              style={styles.labelIcon}
            />
          )}
          <ThemedText
            lightColor={theme.colors.neutralDark}
            style={styles.label}>
            {label}
          </ThemedText>
          {isOptional && (
            <ThemedView style={styles.optionalContainer}>
              <Icon
                name="info"
                size={16}
                color={theme.colors.placeholder}
                style={styles.icon}
              />
              <ThemedText
                lightColor={theme.colors.placeholder}
                style={styles.optionalText}>
                Optional
              </ThemedText>
            </ThemedView>
          )}
        </ThemedView>
      )}
      <ThemedView style={styles.inputContainer}>
        <TextInput
          style={[
            {
              color: theme.colors.neutralDark,
              backgroundColor: theme.colors.neutralLight,
            },
            styles.textInput,
            bordered && {borderColor: theme.colors.stroke},
            isFocused && {borderColor: theme.colors.primary},
            style,
          ]}
          cursorColor={theme.colors.disabled}
          contentStyle={styles.textInput}
          placeholderTextColor={theme.colors.placeholder}
          underlineColor="transparent"
          underlineStyle={styles.underline}
          activeUnderlineColor="transparent"
          onSubmitEditing={Keyboard.dismiss}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setIsFocused(false);
            Keyboard.dismiss;
            onBlur && onBlur();
          }}
          secureTextEntry={secureTextEntry && isPasswordVisible}
          right={
            secureTextEntry && (
              <TextInput.Icon
                icon={() => (
                  <Icon
                    name={isPasswordVisible ? 'eye' : 'eye-off'}
                    size={24}
                    color={theme.colors.placeholder}
                  />
                )}
                onPress={() => setIsPasswordVisible(!isPasswordVisible)}
              />
            )
          }
          disabled={disabled}
          {...rest}
        />
      </ThemedView>
      {/* {rest.value && showPasswordStrengthMeter && (
        <ThemedView style={styles.passwordContainer}>
          <PasswordStrengthMeter password={rest.value || ''} />
        </ThemedView>
      )} */}
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  disabled: {
    opacity: 0.6,
  },
  labelContainer: {
    flexDirection: 'row',
    width: '90%',
    gap: 12,
    alignItems: 'center',
    paddingLeft: 10,
  },
  label: {
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
  },
  labelIcon: {
    marginBottom: 4,
  },
  inputContainer: {
    position: 'relative',
  },
  underline: {
    display: 'none',
  },
  textInput: {
    height: 64,
    paddingHorizontal: 20,
    borderRadius: 10,
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  icon: {
    marginBottom: 2,
  },
  optionalContainer: {
    flexDirection: 'row',
    gap: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 'auto',
  },
  optionalText: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
  },
  passwordContainer: {
    width: '100%',
  },
});

export default CustomTextInput;
