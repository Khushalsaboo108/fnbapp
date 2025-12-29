import * as React from 'react';
import {View, ViewProps} from 'react-native';
import {ThemeContext} from '../../contexts/ThemeContext';

type ThemedViewProps = ViewProps & {
  children?: React.ReactNode;
  lightColor?: string;
  darkColor?: string;
};

const ThemedView = ({
  children,
  style,
  lightColor,
  darkColor,
  ...rest
}: ThemedViewProps) => {
  const {isDarkTheme} = React.useContext(ThemeContext);

  return (
    <View
      style={[
        isDarkTheme && darkColor
          ? {backgroundColor: darkColor}
          : lightColor
          ? {backgroundColor: lightColor}
          : null,
        style,
      ]}
      {...rest}>
      {children}
    </View>
  );
};

export default ThemedView;
