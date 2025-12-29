import React, {forwardRef} from 'react';
import {TextInput, StyleSheet, TextInputProps} from 'react-native';
import {useAppTheme} from '../../contexts/ThemeContext';

interface CodeBoxProps extends TextInputProps {
  digit: string;
  index: number;
  activeIndex: number;
}

const CodeBox = forwardRef<TextInput, CodeBoxProps>(
  ({digit, index, activeIndex, ...props}, ref) => {
    const {theme} = useAppTheme();

    return (
      <TextInput
        ref={ref}
        style={[
          styles.codeBox,
          digit
            ? {backgroundColor: theme.colors.primary}
            : {backgroundColor: theme.colors.neutralLight},
          {
            color: digit ? theme.colors.neutralLight : theme.colors.neutralDark,
          },
          index === activeIndex && [
            styles.activeCodeBox,
            {borderColor: theme.colors.secondary},
          ],
        ]}
        value={digit}
        placeholder="0"
        placeholderTextColor={
          index === activeIndex
            ? `${theme.colors.secondary}80`
            : `${theme.colors.neutralDark}30`
        }
        keyboardType="number-pad"
        maxLength={1}
        caretHidden={true}
        {...props}
      />
    );
  },
);

const styles = StyleSheet.create({
  codeBox: {
    width: 70,
    height: 70,
    borderRadius: 15,
    fontSize: 30,
    fontFamily: 'Poppins-Bold',
    textAlign: 'center',
    paddingLeft: 2,
    paddingBottom: 6,
  },
  activeCodeBox: {
    borderWidth: 2,
  },
});

export default CodeBox;
