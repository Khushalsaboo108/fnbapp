import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import LoginForm from '../../../screens/auth/login/Login';
import ForgetPasswordScreen from '../../../screens/auth/login/ForgetPassword';
import ResetOtpScreen from '../../../screens/auth/login/ResetOtp';
import ResetPasswordScreen from '../../../components/ResetPassword';

const Stack = createNativeStackNavigator();

const LoginFormLayout = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Login" component={LoginForm} />
      <Stack.Screen name="ForgetPassword" component={ForgetPasswordScreen} />
      <Stack.Screen name="ResetOtp" component={ResetOtpScreen} />
      <Stack.Screen
        name="ResetPassword"
        options={{fullScreenGestureEnabled: false}}
        component={ResetPasswordScreen}
      />
    </Stack.Navigator>
  );
};

export default LoginFormLayout;
