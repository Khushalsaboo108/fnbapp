import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {screens} from '../../constants/post-register-screens';
import {useAppTheme} from '../../contexts/ThemeContext';
import Flowers from '../../components/Flowers';

const Stack = createNativeStackNavigator();

const PostRegisterLayout = () => {
  const {theme} = useAppTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: {backgroundColor: theme.colors.background},
      }}>
      {screens.map(stack => (
        <Stack.Screen
          key={stack.id}
          name={stack.name}
          component={stack.screen}
        />
      ))}
      <Stack.Screen 
        name="Flowers" 
        component={Flowers}
      />
    </Stack.Navigator>
  );
};

export default PostRegisterLayout;