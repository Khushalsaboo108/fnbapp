import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import EntertainingNowScreen from '../../screens/tabs/EnterTainingNow';
import Filter from '../../components/common/Filter';
import GoLiveScreen from '../../screens/tabs/profile/GoLive';
import UserProfile from '../../components/UserProfile';

const Stack = createNativeStackNavigator();

const EntertainingNowLayout = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="EntertainingNow" component={EntertainingNowScreen} />
      <Stack.Screen name="FilterScreen" component={Filter} />
      <Stack.Screen name="GoLive" component={GoLiveScreen} />
      <Stack.Screen
        name="SingleUser"
        component={UserProfile}
      />
    </Stack.Navigator>
  );
};

export default EntertainingNowLayout;
