import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import HomeScreen from '../../screens/tabs/Home';
import ReportAccount from '../../components/ReportAccount';

const Stack = createNativeStackNavigator();

const HomeLayout = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="ReportAccount" component={ReportAccount} />
    </Stack.Navigator>
  );
};

export default HomeLayout;
