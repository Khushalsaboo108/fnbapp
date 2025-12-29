import React, {useEffect, useState} from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import MatchOptionsLayout from './MatchOptionsLayout';
import Notifications from '../../../components/Notifications';
import NotificationService from '../../../services/notification-api.service';
import {useSocket} from '../../../contexts/SocketContext';
import UserProfile from '../../../components/UserProfile';

const Stack = createNativeStackNavigator();

const MatchesLayout = () => {
  const [unreadCount, setUnreadCount] = useState(0);
  const socket = useSocket();

  useEffect(() => {
    const fetchInitialNotifications = async () => {
      try {
        const data = await NotificationService.fetchNotifications();
        const unreadNotifications = data.filter(notif => !notif.isRead);
        setUnreadCount(unreadNotifications.length);
      } catch (error) {
        console.error('Error loading notifications:', error);
      }
    };

    fetchInitialNotifications();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleNewRequest = (newNotification: any) => {
      if (newNotification && newNotification.id) {
        setUnreadCount(prev => prev + 1);
      }
    };

    socket.on('NEW_REQUEST', handleNewRequest);

    return () => {
      socket.off('NEW_REQUEST', handleNewRequest);
    };
  }, [socket]);

  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen
        name="MatchOptionsLayout"
        children={props => (
          <MatchOptionsLayout {...props} unreadCount={unreadCount} />
        )}
      />
      <Stack.Screen
        name="Notifications"
        children={props => (
          <Notifications {...props} updateUnreadCount={setUnreadCount} />
        )}
      />
      <Stack.Screen
        name="SingleUserFromMatches"
        component={UserProfile}
      />
    </Stack.Navigator>
  );
};

export default MatchesLayout;