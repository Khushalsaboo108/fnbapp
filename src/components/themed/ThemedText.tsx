import * as React from 'react';
import {ThemeContext} from '../../contexts/ThemeContext';
import {Text, TextProps} from 'react-native';

type ThemedTextProps = TextProps & {
  children: React.ReactNode;
  lightColor?: string;
  darkColor?: string;
};

const ThemedText = ({
  children,
  style,
  lightColor,
  darkColor,
  ...rest
}: ThemedTextProps) => {
  const {isDarkTheme} = React.useContext(ThemeContext);

  return (
    <Text
      style={[
        isDarkTheme && darkColor
          ? {color: darkColor}
          : lightColor
          ? {color: lightColor}
          : null,
        style,
      ]}
      {...rest}>
      {children}
    </Text>
  );
};

export default ThemedText;
