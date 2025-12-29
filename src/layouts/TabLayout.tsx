// TabLayout.tsx - Updated to remove Flowers screen
import React from 'react';
import {
  createBottomTabNavigator,
  BottomTabNavigationOptions,
} from '@react-navigation/bottom-tabs';
import {
  RouteProp,
  getFocusedRouteNameFromRoute,
} from '@react-navigation/native';
import HomeLayout from './tabs/HomeLayout';
import EntertainingNowLayout from './tabs/EntertainingNowLayout';
import ChatLayout from './tabs/ChatLayout';
import ProfileLayout from './tabs/profile/ProfileLayout';
import {Image, Platform, StyleSheet, Dimensions} from 'react-native';
import {useAppTheme} from '../contexts/ThemeContext';
import {
  ActiveChatIcon,
  ActiveDiscoveryIcon,
  ActiveHeartIcon,
  ActiveHomeIcon,
  ActiveProfileIcon,
  ChatIcon,
  DiscoveryIcon,
  HeartIcon,
  HomeIcon,
  ProfileIcon,
} from '../assets/images';
import MatchesLayout from './tabs/matches/MatchesLayout';
import ThemedText from '../components/themed/ThemedText';

const Tab = createBottomTabNavigator();

const {width} = Dimensions.get('window');
const isTablet = width >= 768;

type TabScreenProps = {
  route: RouteProp<Record<string, object | undefined>, string>;
  navigation: any;
};

const TabLayout: React.FC = () => {
  const {theme} = useAppTheme();

  const getTabBarStyle = (
    route: RouteProp<Record<string, object | undefined>, string>,
  ): object => {
    const routeName = getFocusedRouteNameFromRoute(route) ?? '';

    if (routeName === 'Messages') {
      return {display: 'none'};
    }

    const isIOS = Platform.OS === 'ios';

    return {
      borderTopRightRadius: 25,
      borderTopLeftRadius: 25,
      backgroundColor: theme.colors.neutralLight,
      position: 'absolute',
      paddingTop: isTablet ? 16 : isIOS ? 14 : 6,
      paddingBottom: isIOS ? 30 : 12,
      height: isIOS ? 100 : 72,
    };
  };

  const getLabelStyle = (focused: boolean) => [
    styles.tabLabel,
    {
      fontSize: isTablet ? 12 : 9,
      color: focused ? theme.colors.secondary : theme.colors.grey,
    },
  ];

  const renderLabel = (label: string) => {
    return ({focused}: {focused: boolean}) => (
      <ThemedText style={getLabelStyle(focused)}>{label}</ThemedText>
    );
  };

  return (
    <Tab.Navigator
      screenOptions={({route}: TabScreenProps): BottomTabNavigationOptions => ({
        headerShown: false,
        tabBarStyle: getTabBarStyle(route),
        tabBarItemStyle: styles.tabItemContainer,
        tabBarActiveTintColor: theme.colors.secondary,
        tabBarInactiveTintColor: theme.colors.grey,
      })}>
      <Tab.Screen
        name="HomeLayout"
        component={HomeLayout}
        options={{
          tabBarLabel: renderLabel('Suggested Connections'),
          tabBarIcon: ({focused}) => (
            <Image
              source={focused ? ActiveHomeIcon : HomeIcon}
              style={[styles.notFocused, focused && styles.focused]}
            />
          ),
        }}
        listeners={({navigation}) => ({
          tabPress: e => {
            e.preventDefault();
            navigation.navigate('HomeLayout', {
              screen: 'Home',
              params: {refresh: Date.now()},
            });
          },
        })}
      />
      <Tab.Screen
        name="EntertainingNowLayout"
        component={EntertainingNowLayout}
        options={{
          tabBarLabel: renderLabel('Entertaining Now'),
          tabBarIcon: ({focused}) => (
            <Image
              source={focused ? ActiveDiscoveryIcon : DiscoveryIcon}
              style={[styles.notFocused, focused && styles.focused]}
            />
          ),
        }}
      />
      <Tab.Screen
        name="MatchesLayout"
        component={MatchesLayout}
        options={{
          tabBarLabel: renderLabel('Likes'),
          tabBarIcon: ({focused}) => (
            <Image
              source={focused ? ActiveHeartIcon : HeartIcon}
              style={[styles.notFocused, focused && styles.focused]}
            />
          ),
        }}
      />
      <Tab.Screen
        name="ChatLayout"
        component={ChatLayout}
        options={{
          tabBarLabel: renderLabel('Chats'),
          tabBarIcon: ({focused}) => (
            <Image
              source={focused ? ActiveChatIcon : ChatIcon}
              style={[styles.notFocused, focused && styles.focused]}
            />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileLayout"
        component={ProfileLayout}
        options={{
          tabBarLabel: renderLabel('Profile'),
          tabBarIcon: ({focused}) => (
            <Image
              source={focused ? ActiveProfileIcon : ProfileIcon}
              style={[styles.notFocused, focused && styles.focused]}
            />
          ),
        }}
        listeners={({navigation}) => ({
          tabPress: e => {
            navigation.navigate('ProfileLayout', {
              screen: 'Profile',
            });
          },
        })}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  focused: {width: 28, height: 28},
  notFocused: {width: 26, height: 26},
  tabItemContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  tabLabel: {
    fontFamily: 'Poppins-Regular',
    textAlign: 'center',
    height: 30,
    width: '100%',
    textAlignVertical: 'center',
  },
});

export default TabLayout;