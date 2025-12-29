import {_delete, _get} from '../configs/api-methods.config';
import {Chat, ChatAPIResponse} from '../types/chat-api.type';
import MessageService from './messages-api.service';

export default class ChatService {
  /**
   * Fetches the list of chats for the current user, with the ability to search by first name.
   * @param firstName The first name to filter chats by.
   * @returns A promise that resolves to an array of chats.
   */
  static async fetchChats(
    firstName?: string,
    currentUserId?: string,
  ): Promise<Chat[]> {
    try {
      if (!currentUserId) {
        console.warn('fetchChats: currentUserId is required');
        return [];
      }

      const queryParams = firstName ? {firstName} : undefined;
      const response = await _get<ChatAPIResponse>(
        'chat/my-chats',
        queryParams,
      );

      if (!response.success || response.chats.length === 0) {
        console.warn(response.message || 'No chats found');
        return [];
      }

      const chatsWithLastMessage = await Promise.all(
        response.chats.map(async chat => {
          try {
            const {messages, connectionStatus} =
              await MessageService.fetchChatData(chat._id, 1, currentUserId);

            let lastMessage = 'No messages yet';
            let lastMessageTimestamp: number | null = null;

            if (messages.length > 0) {
              const sortedMessages = [...messages].sort(
                (a, b) =>
                  new Date(b.date).getTime() - new Date(a.date).getTime(),
              );

              let lastMsg = sortedMessages.find(
                msg =>
                  msg.type === 'MESSAGE' ||
                  (msg.type === 'FLOWERS' && msg.sender === 'outgoing'),
              );

              if (!lastMsg) lastMsg = sortedMessages[0];

              if (lastMsg.text && lastMsg.text.includes('Hi!')) {
                lastMessage = lastMsg.text;

                if (connectionStatus === 'accepted') {
                  const messageParts = lastMsg.text.split('!');
                  if (messageParts.length > 1) {
                    lastMessage = messageParts[0] + '!' + messageParts[1];
                  }
                }
              } else {
                lastMessage = lastMsg.attachments?.length
                  ? 'Image'
                  : lastMsg.text || 'No content';
              }

              if (lastMsg.date) {
                const dateObj = new Date(lastMsg.date);
                lastMessageTimestamp = isNaN(dateObj.getTime())
                  ? null
                  : dateObj.getTime();
              }
            }

            return {
              _id: chat._id,
              username: `${chat.firstname} ${chat.lastname}`,
              avatar: chat.avatar,
              lastMessage,
              lastMessageTimestamp,
              active: false,
              highlighted: false,
              unreadCount: 0,
            };
          } catch (err) {
            console.error(`Error fetching messages for chat ${chat._id}:`, err);
            return {
              _id: chat._id,
              username: `${chat.firstname} ${chat.lastname}`,
              avatar: chat.avatar,
              lastMessage: 'No messages yet',
              lastMessageTimestamp: 0,
              active: false,
              highlighted: false,
              unreadCount: 0,
            };
          }
        }),
      );

      const sorted = chatsWithLastMessage.sort((a, b) => {
        const timeA = a.lastMessageTimestamp || 0;
        const timeB = b.lastMessageTimestamp || 0;
        return timeB - timeA;
      });

      return sorted;
    } catch (error) {
      console.error('Error fetching chats:', error);
      return [];
    }
  }

  /**
   * Deletes a chat by its ID.
   * @param chatId The ID of the chat to delete.
   * @returns A promise resolving when the deletion is complete.
   */
  static async deleteChat(chatId: string): Promise<boolean> {
    try {
      const response = await _delete<{success: boolean; message?: string}>(
        `chat/${chatId}`,
      );
      if (!response.success) {
        console.warn(
          `Failed to delete chat: ${response.message || 'Unknown error'}`,
        );
        return false;
      }
      return true;
    } catch (error) {
      console.error(`Error deleting chat ${chatId}:`, error);
      return false;
    }
  }
}
