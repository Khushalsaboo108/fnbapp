import React, {useCallback, useEffect} from 'react';
import {StyleSheet, FlatList, Image, TouchableOpacity} from 'react-native';
import CommonHeader from './common/CommonHeader';
import {useAppTheme} from '../contexts/ThemeContext';
import ThemedSafeArea from './themed/ThemedSafeArea';
import ThemedView from './themed/ThemedView';
import ThemedText from './themed/ThemedText';
import Icon from 'react-native-vector-icons/Feather';
import {Notification} from '../types/notification-api.type';
import {useSocket} from '../contexts/SocketContext';
import {SwrConf} from '../configs/swr-fetcher';
import useSWR from 'swr';
import {ThumbApiService} from '../services/thumb-api.service';
import {showToast} from '../utils/functions';
import {DummyProfileIcon} from '../assets/images';

interface NotificationsProps {
  updateUnreadCount: (count: number) => void;
}

const Notifications = ({updateUnreadCount}: NotificationsProps) => {
  const {theme} = useAppTheme();
  const socket = useSocket();

  const {
    data: notifications = [],
    mutate,
    isLoading,
    error,
  } = useSWR(
    SwrConf.Notifications.list.key,
    SwrConf.Notifications.list.fetcher,
    SwrConf.Notifications.list.config,
  );

  if (error) {
    console.error('SWR Fetch Error:', error);
  }

  const updateUnread = useCallback(
    (data: Notification[]) => {
      const unreadCount = data.filter(n => !n.isRead).length;
      // console.log('Unread Notifications Count:', unreadCount);
      updateUnreadCount(unreadCount);
    },
    [updateUnreadCount],
  );

  useEffect(() => {
    // console.log('Updating unread count from SWR data...');
    updateUnread(notifications);
  }, [notifications, updateUnread]);

  useEffect(() => {
    if (!socket) return;

    // console.log('Setting up socket listener in Notifications for SWR sync...');

    const handleNewRequest = (newNotification: any) => {
      // console.log('NEW_REQUEST received in Notifications:', newNotification);

      if (!newNotification || !newNotification.id) {
        console.error('Invalid notification data received:', newNotification);
        return;
      }

      const formattedNotification: Notification = {
        id: newNotification.id,
        message: newNotification.message || 'No message provided',
        profileImage: newNotification.profileImage || DummyProfileIcon,
        isRead: false,
      };

      mutate(prev => {
        const isDuplicate = (prev || []).some(
          notif => notif.id === formattedNotification.id,
        );
        if (isDuplicate) {
          return prev;
        }

        const updatedNotifications = [formattedNotification, ...(prev || [])];
        // console.log(
        //   'Updated notifications in SWR cache:',
        //   updatedNotifications,
        // );

        const unreadCount = updatedNotifications.filter(n => !n.isRead).length;
        updateUnreadCount(unreadCount);

        return updatedNotifications;
      }, false);
    };

    socket.on('NEW_REQUEST', handleNewRequest);

    return () => {
      // console.log('Cleaning up socket listener from Notifications...');
      socket.off('NEW_REQUEST', handleNewRequest);
    };
  }, [socket, mutate, updateUnreadCount]);

  const handleAction = async (targetUserId: string, accept: boolean) => {
    try {
      const response = await ThumbApiService.setThumbsUpAndDown({
        targetUserId,
        type: accept,
      });
      if (response && response.message) {
        showToast('success', response.message);
        mutate(prev => {
          const updated = (prev || []).filter(n => n.id !== targetUserId);
          updateUnread(updated);
          return updated;
        }, false);
      }
    } catch (err) {
      throw err;
    }
  };

  return (
    <ThemedView style={styles.root} lightColor={theme.colors.background}>
      <CommonHeader headerText="Notifications" />
      <ThemedSafeArea
        edges={['bottom']}
        style={styles.container}
        lightColor={theme.colors.background}>
        <FlatList
          data={notifications}
          keyExtractor={item => item.id}
          refreshing={isLoading}
          onRefresh={() => {
            console.log('Manual refresh triggered for SWR notifications...');
            mutate();
          }}
          renderItem={({item}) => (
            <ThemedView
              style={styles.notificationRow}
              lightColor={theme.colors.neutralLight}>
              <Image
                source={
                  item.profileImage
                    ? {uri: item.profileImage}
                    : DummyProfileIcon
                }
                style={[
                  styles.profileImage,
                  {borderColor: theme.colors.disabled},
                ]}
              />
              <ThemedText
                style={styles.notificationText}
                lightColor={theme.colors.neutralDark}>
                {item.message}
              </ThemedText>

              <ThemedView style={styles.actionButtons}>
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    {
                      backgroundColor: theme.colors.neutralLight,
                      borderColor: theme.colors.disabled,
                    },
                  ]}
                  onPress={() => handleAction(item.id, true)}>
                  <Icon name="check" size={20} color={theme.colors.success} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    {
                      backgroundColor: theme.colors.neutralLight,
                      borderColor: theme.colors.disabled,
                    },
                  ]}
                  onPress={() => handleAction(item.id, false)}>
                  <Icon name="x" size={20} color={theme.colors.primary} />
                </TouchableOpacity>
              </ThemedView>
            </ThemedView>
          )}
          ListEmptyComponent={
            <ThemedText
              style={styles.emptyText}
              lightColor={theme.colors.disabled}>
              No notifications yet
            </ThemedText>
          }
        />
      </ThemedSafeArea>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  root: {flex: 1},
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  notificationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  profileImage: {
    width: 40,
    height: 40,
    borderWidth: 1,
    borderRadius: 20,
    marginRight: 10,
  },
  notificationText: {
    flex: 1,
    fontSize: 16,
    flexWrap: 'wrap',
  },
  actionButtons: {
    flexDirection: 'row',
    marginLeft: 10,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 5,
  },
  emptyText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 20,
  },
});

export default Notifications;
