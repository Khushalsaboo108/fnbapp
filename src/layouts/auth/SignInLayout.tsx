import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import SignInScreen from '../../screens/auth/SignIn';
import LoginFormLayout from './login/LoginFormLayout';
import GetEmailScreen from '../../screens/auth/register/GetEmail';

const Stack = createNativeStackNavigator();

const SignInLayout = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Login" component={SignInScreen} />
      <Stack.Screen name="LoginFormLayout" component={LoginFormLayout} />
      <Stack.Screen name="GetEmail" component={GetEmailScreen} />
    </Stack.Navigator>
  );
};

export default SignInLayout;
