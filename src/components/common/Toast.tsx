import React from 'react';
import {StyleSheet} from 'react-native';
import ThemedView from '../themed/ThemedView';
import ThemedText from '../themed/ThemedText';
import {useAppTheme} from '../../contexts/ThemeContext';
import {BaseToastProps, ToastConfigParams} from 'react-native-toast-message';

const CustomToast = (props: ToastConfigParams<BaseToastProps>) => {
  const {theme} = useAppTheme();
  return (
    <ThemedView
      style={[
        styles.toastContainer,
        {
          backgroundColor: theme.colors.neutralLight,
          borderColor:
            props.type === 'success'
              ? theme.colors.success
              : props.type === 'error'
              ? theme.colors.error
              : theme.colors.info,
        },
      ]}>
      <ThemedText style={[styles.text, {color: theme.colors.neutralDark}]}>
        {props.text1}
      </ThemedText>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  toastContainer: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderLeftWidth: 6,
    borderRadius: 6,
    width: '95%',
    maxWidth: 400,
    elevation: 2,
  },
  text: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 14,
  },
});

export default CustomToast;
