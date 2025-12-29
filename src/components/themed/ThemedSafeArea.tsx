import * as React from 'react';
import {ThemeContext} from '../../contexts/ThemeContext';
import {SafeAreaView, SafeAreaViewProps} from 'react-native-safe-area-context';
import {StyleSheet} from 'react-native';

type ThemedSafeAreaProps = SafeAreaViewProps & {
  children?: React.ReactNode;
  lightColor?: string;
  darkColor?: string;
};

const ThemedSafeArea = ({
  children,
  style,
  lightColor,
  darkColor,
  edges,
  ...rest
}: ThemedSafeAreaProps) => {
  const {isDarkTheme} = React.useContext(ThemeContext);

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        isDarkTheme && darkColor
          ? {backgroundColor: darkColor}
          : lightColor
          ? {backgroundColor: lightColor}
          : null,
        style,
      ]}
      edges={edges}
      {...rest}>
      {children}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
});

export default ThemedSafeArea;
