import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import SignUpScreen from '../../screens/auth/SignUp';
import RegisterFormLayout from './register/RegisterFormLayout';
import IntroductionScreen from '../../components/Introduction';
import GetEmailScreen from '../../screens/auth/register/GetEmail';

const Stack = createNativeStackNavigator();

const SignUpLayout = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Introduction" component={IntroductionScreen} />
      <Stack.Screen name="Register" component={SignUpScreen} />
      <Stack.Screen name="RegisterFormLayout" component={RegisterFormLayout} />
      <Stack.Screen name="GetEmail" component={GetEmailScreen} />
    </Stack.Navigator>
  );
};

export default SignUpLayout;
