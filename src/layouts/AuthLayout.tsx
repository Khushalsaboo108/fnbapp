import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import OnboardingLayout from './auth/OnboardingLayout';
import SignInLayout from './auth/SignInLayout';
import SignUpLayout from './auth/SignUpLayout';

const AuthLayout = () => {
  const Auth = createStackNavigator();

  return (
    <Auth.Navigator
      initialRouteName="Onboarding"
      screenOptions={{headerShown: false}}>
      <Auth.Screen name="OnboardingLayout" component={OnboardingLayout} />
      <Auth.Screen name="SignInLayout" component={SignInLayout} />
      <Auth.Screen name="SignUpLayout" component={SignUpLayout} />
    </Auth.Navigator>
  );
};

export default AuthLayout;
