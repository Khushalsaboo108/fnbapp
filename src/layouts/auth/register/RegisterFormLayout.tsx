import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import RegisterForm from '../../../screens/auth/register/Register';
import RegisterOtpScreen from '../../../screens/auth/register/RegisterOtp';

const Stack = createNativeStackNavigator();

const RegisterFormLayout = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="RegisterForm" component={RegisterForm} />
      <Stack.Screen name="RegisterOtp" component={RegisterOtpScreen} />
    </Stack.Navigator>
  );
};

export default RegisterFormLayout;
