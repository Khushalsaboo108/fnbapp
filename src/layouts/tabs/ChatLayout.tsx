import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import ChatScreen from '../../screens/tabs/Chat';
import MessagesScreen from '../../screens/tabs/Messages';

const Stack = createNativeStackNavigator();

const ChatLayout = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="Messages" component={MessagesScreen} />
    </Stack.Navigator>
  );
};

export default ChatLayout;
