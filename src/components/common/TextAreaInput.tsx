import React, {useState} from 'react';
import {StyleSheet, Keyboard, TextInput} from 'react-native';
import {TextInputProps} from 'react-native-paper';
import ThemedText from '../themed/ThemedText';
import ThemedView from '../themed/ThemedView';
import {useAppTheme} from '../../contexts/ThemeContext';

type CustomTextAreaInputProps = TextInputProps & {
  label?: string;
  onBlur?: () => void;
  maxLength?: number;
  bordered?: boolean;
};

const CustomTextAreaInput = ({
  label,
  onBlur,
  maxLength,
  style,
  value,
  onChangeText,
  bordered,
  ...rest
}: CustomTextAreaInputProps) => {
  const {theme} = useAppTheme();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <ThemedView style={styles.container}>
      {label && (
        <ThemedText lightColor={theme.colors.neutralDark} style={styles.label}>
          {label}
        </ThemedText>
      )}
      <ThemedView style={styles.textAreaContainer}>
        <TextInput
          style={[
            {
              color: theme.colors.neutralDark,
              backgroundColor: theme.colors.neutralLight,
            },
            styles.textArea,
            bordered && {borderColor: theme.colors.stroke},
            isFocused && {borderColor: theme.colors.primary},
            style,
          ]}
          multiline
          numberOfLines={4}
          value={value}
          onChangeText={onChangeText}
          placeholderTextColor={theme.colors.placeholder}
          underlineColor="transparent"
          underlineStyle={styles.underline}
          onSubmitEditing={Keyboard.dismiss}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setIsFocused(false);
            Keyboard.dismiss();
            onBlur && onBlur();
          }}
          {...rest}
        />
        {/* Optional: Remove this block if character count isn't needed */}
        {/* <ThemedText
          style={styles.characterCount}
          lightColor={theme.colors.disabled}>
          {`${value?.length || 0}/${maxLength}`}
        </ThemedText> */}
      </ThemedView>
    </ThemedView>
  );
};


const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
    width: '90%',
    paddingLeft: 10,
  },
  textAreaContainer: {
    position: 'relative',
  },
  textArea: {
    height: 120,
    paddingTop: 20,
    paddingBottom: 32,
    paddingHorizontal: 20,
    borderRadius: 10,
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
    borderWidth: 2,
    borderColor: 'transparent',
    textAlignVertical: 'top',
  },
  underline: {display: 'none'},
  characterCount: {
    position: 'absolute',
    bottom: 10,
    right: 20,
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
  },
});

export default CustomTextAreaInput;
