import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import OnboardingScreen from '../../screens/auth/Onboarding';
import TermsConditions from '../../components/TermsConditions';
import PrivacyPolicy from '../../components/PrivacyPolicy';

const Stack = createNativeStackNavigator();

const OnboardingLayout = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="TermsConditions" component={TermsConditions} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicy} />
    </Stack.Navigator>
  );
};

export default OnboardingLayout;
