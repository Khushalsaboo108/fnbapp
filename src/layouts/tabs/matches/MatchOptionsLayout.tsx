/* eslint-disable react/no-unstable-nested-components */
import React from 'react';
import {useAppTheme} from '../../../contexts/ThemeContext';
import CommonHeader from '../../../components/common/CommonHeader';
import MatchesIconButton from '../../../components/common/MatchesIconButton';
import {StyleSheet} from 'react-native';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import ThemedSafeArea from '../../../components/themed/ThemedSafeArea';
import {
  MConnectionIcon,
  MDislikeIcon,
  MHeartIcon,
  MLikeIcon,
  MatchBackImage,
} from '../../../assets/images';
import Connections from '../../../screens/tabs/matches/Connections';
import MyLikes from '../../../screens/tabs/matches/MyLikes';
import LikesMe from '../../../screens/tabs/matches/LikesMe';
import Passed from '../../../screens/tabs/matches/Passed';
import ThemedView from '../../../components/themed/ThemedView';
import NotificationButton from '../../../components/common/NotificationButton';
import {NavigationProp, ParamListBase} from '@react-navigation/native';
import Requests from '../../../screens/tabs/matches/Requests';

const Tab = createMaterialTopTabNavigator();

type MatchOptionsLayoutProps = {
  navigation: NavigationProp<ParamListBase>;
  unreadCount: number;
};

const MatchOptionsLayout = ({
  navigation,
  unreadCount,
}: MatchOptionsLayoutProps) => {
  const {theme} = useAppTheme();

  return (
    <ThemedView
      style={styles.outerContainer}
      lightColor={theme.colors.background}>
      <CommonHeader
        headerText="Likes"
        rightButton={
          <NotificationButton
            onPress={() =>
              navigation.navigate('MatchesLayout', {screen: 'Notifications'})
            }
            newRequestsCount={unreadCount}
          />
        }
      />
      <ThemedSafeArea edges={['bottom']} style={styles.container}>
        <Tab.Navigator
          sceneContainerStyle={styles.sceneContainer}
          screenOptions={{
            tabBarScrollEnabled: true,
            tabBarShowLabel: false,
            tabBarPressColor: 'transparent',
            tabBarPressOpacity: 1,
            tabBarItemStyle: {
              width: 'auto',
              padding: 0,
              margin: 0,
            },
            tabBarIconStyle: {
              height: 115,
              width: 'auto',
            },
            tabBarStyle: {
              backgroundColor: 'transparent',
              elevation: 0,
              marginBottom: 20,
            },
            tabBarContentContainerStyle: {
              gap: 20,
              width: 'auto',
              paddingEnd: 20
            },
            tabBarIndicatorStyle: {
              backgroundColor: 'transparent',
            },
          }}>
          <Tab.Screen
            name={'Connects'}
            component={Connections}
            options={{
              tabBarIcon: ({focused}) => (
                <MatchesIconButton
                  image={MatchBackImage}
                  icon={MConnectionIcon}
                  title="Connected"
                  focused={focused}
                />
              ),
              tabBarIconStyle: {
                height: 115,
                width: 'auto',
                paddingStart: 20,
              },
            }}
          />
          <Tab.Screen
            name={'Requests'}
            component={Requests}
            options={{
              tabBarIcon: ({focused}) => (
                <MatchesIconButton
                  image={MatchBackImage}
                  icon={MConnectionIcon}
                  title={'Requested\nConnection'}
                  focused={focused}
                />
              ),
            }}
          />
          <Tab.Screen
            name={'MyLikes'}
            component={MyLikes}
            options={{
              tabBarIcon: ({focused}) => (
                <MatchesIconButton
                  image={MatchBackImage}
                  icon={MHeartIcon}
                  title="My Likes"
                  focused={focused}
                />
              ),
            }}
          />
          <Tab.Screen
            name={'LikesMe'}
            component={LikesMe}
            options={{
              tabBarIcon: ({focused}) => (
                <MatchesIconButton
                  image={MatchBackImage}
                  icon={MHeartIcon}
                  title="Likes Me"
                  focused={focused}
                />
              ),
            }}
          />
          <Tab.Screen
            name={'Passed'}
            component={Passed}
            options={{
              tabBarIcon: ({focused}) => (
                <MatchesIconButton
                  image={MatchBackImage}
                  icon={MDislikeIcon}
                  title="Passed"
                  focused={focused}
                />
              ),
            }}
          />
        </Tab.Navigator>
      </ThemedSafeArea>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
  },
  container: {
    marginTop: 20,
    gap: 10,
  },
  sceneContainer: {
    backgroundColor: 'transparent',
  },
});

export default MatchOptionsLayout;
