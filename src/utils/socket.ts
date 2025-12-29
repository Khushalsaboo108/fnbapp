import {Socket} from 'socket.io-client';
import {NEW_MESSAGE, NEW_MESSAGE_ALERT, NEW_REQUEST} from '../constants/const';
import {Notification} from '../types/notification-api.type';
import {AlertData, Chat} from '../types/chat-api.type';
import {formatMessage} from './functions';
import {Attachment, Message} from '../types/messages-api.type';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DummyProfileIcon } from '../assets/images';

const ACTIVE_CHAT_KEY = '@active_chat_id';

export const setActiveChatId = async (chatId: string | null) => {
  try {
    if (chatId) {
      await AsyncStorage.setItem(ACTIVE_CHAT_KEY, chatId);
    } else {
      await AsyncStorage.removeItem(ACTIVE_CHAT_KEY);
    }
  } catch (error) {
    console.error('Error setting active chat:', error);
  }
};

export const getActiveChatId = async (): Promise<string | null> => {
  try {
    const chatId = await AsyncStorage.getItem(ACTIVE_CHAT_KEY);
    return chatId;
  } catch (error) {
    console.error('Error getting active chat:', error);
    return null;
  }
};

export const sendMessage = (
  socket: Socket | null,
  chatId: string,
  messageText: string | null,
  members: string[],
  attachments: Attachment[] | null,
  updateMessages: (updateFn: (prevMessages: Message[]) => Message[]) => void,
) => {
  if (!messageText?.trim() && (!attachments || attachments.length === 0)) {
    return;
  }

  const createdAt = new Date();
  const newMessage = formatMessage(
    Date.now().toString(),
    messageText || '',
    'outgoing',
    'outgoing',
    createdAt,
    attachments || [],
  );

  if (socket) {
    socket.emit(NEW_MESSAGE, {
      chatId,
      message: messageText || '',
      members,
      attachments: attachments?.map(att => ({
        _id: att._id,
        public_id: att.public_id,
        secure_url: att.secure_url,
      })),
      createdAt: createdAt.toISOString(),
    });
  }

  updateMessages(prevMessages => [...prevMessages, newMessage]);
};

export const listenForNewMessages = (
  socket: Socket | null,
  updateMessages: Function,
  currentUserId: string,
) => {
  if (!socket) {
    return;
  }
  socket.on(NEW_MESSAGE, (newMessage: any) => {
    const message = newMessage.message;
    if (message.sender._id === currentUserId) {
      return;
    }
    
    const formattedMessage = formatMessage(
      message._id,
      message.content,
      message.sender._id,
      currentUserId,
      message.createdAt,
      message.attachments || [],
    );
    updateMessages((prevMessages: any[]) => [
      ...prevMessages,
      formattedMessage,
    ]);
  });
};

export const listenForNewRequests = (
  socket: Socket | null,
  updateNotifications: (
    updateFn: (prev: Notification[]) => Notification[],
  ) => void,
  updateUnreadCount: (count: number) => void,
) => {
  if (!socket) {
    console.warn('Socket is not connected. Cannot listen for new requests.');
    return;
  }

  socket.on('NEW_REQUEST', (newNotification: Partial<Notification>) => {
    if (!newNotification || !newNotification.id) {
      console.error('Invalid notification data received:', newNotification);
      return;
    }

    const formattedNotification: Notification = {
      id: newNotification.id,
      message: newNotification.message || 'No message provided',
      profileImage:
        newNotification.profileImage || DummyProfileIcon,
      isRead: false,
    };

    updateNotifications(prev => {
      const isDuplicate = prev.some(
        notif => notif.id === formattedNotification.id,
      );
      if (isDuplicate) {
        return prev;
      }

      const updatedNotifications = [formattedNotification, ...prev];
      updateUnreadCount(updatedNotifications.filter(n => !n.isRead).length);
      return updatedNotifications;
    });
  });
};

export const listenForNewMessageAlerts = (
  socket: Socket | null,
  updateChats: Function,
) => {
  if (!socket) {
    return;
  }
  socket.on(NEW_MESSAGE_ALERT, async (alertData: AlertData) => {
    // console.log('NEW_MESSAGE_ALERT received:', alertData);
    const activeChatId = await getActiveChatId();
    const isCurrentlyViewing = activeChatId === alertData.chatId;

    const messageContent =
      alertData.message || alertData.content || 'New message';

    updateChats((prevChats: Chat[]) => {
      if (prevChats.length === 0) {
        console.log("Chats array is empty. Can't highlight.");
        return prevChats;
      }

      const updatedChats = prevChats.map(chat => {
        if (chat._id === alertData.chatId) {
          if (isCurrentlyViewing) {
            return {
              ...chat,
              highlighted: false,
              unreadCount: 0,
              lastMessage: messageContent,
              lastMessageTimestamp: Date.now(),
            };
          }
          return {
            ...chat,
            highlighted: true,
            unreadCount: (chat.unreadCount || 0) + 1,
            lastMessage: messageContent,
            lastMessageTimestamp: Date.now(),
          };
        }
        return chat;
      });

      return updatedChats.sort((a, b) => {
        if (a.highlighted && !b.highlighted) return -1;
        if (!a.highlighted && b.highlighted) return 1;

        const timeA = a.lastMessageTimestamp || 0;
        const timeB = b.lastMessageTimestamp || 0;
        return timeB - timeA;
      });
    });
  });
};

export const clearChatHighlight = (chatId: string, updateChats: Function) => {
  updateChats((prevChats: Chat[]) => {
    return prevChats.map(chat =>
      chat._id === chatId
        ? {...chat, highlighted: false, unreadCount: 0}
        : chat,
    );
  });
};

export const removeSocketListeners = (socket: Socket | null) => {
  if (!socket) {
    return;
  }
  console.log('Removing all socket listeners.');
  socket.off(NEW_REQUEST);
  socket.off(NEW_MESSAGE_ALERT);
  socket.off(NEW_MESSAGE);
};
