import * as React from 'react';
import {ThemeContext} from '../../contexts/ThemeContext';
import {ScrollViewProps, StyleSheet} from 'react-native';
import {ScrollView} from 'react-native-gesture-handler';

type ThemedScrollViewProps = ScrollViewProps & {
  children: React.ReactNode;
  reference?: any;
  lightColor?: string;
  darkColor?: string;
};

const ThemedScrollView = ({
  children,
  reference,
  style,
  lightColor,
  darkColor,
  ...rest
}: ThemedScrollViewProps) => {
  const {isDarkTheme} = React.useContext(ThemeContext);

  return (
    <ScrollView
      // keyboardDismissMode="interactive"
      contentContainerStyle={styles.contentContainerStyle}
      style={[
        styles.safeArea,
        isDarkTheme && darkColor
          ? {backgroundColor: darkColor}
          : lightColor
          ? {backgroundColor: lightColor}
          : null,
        style,
      ]}
      ref={reference && reference}
      {...rest}>
      {children}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  contentContainerStyle: {
    flexGrow: 1,
  },
});

export default ThemedScrollView;
