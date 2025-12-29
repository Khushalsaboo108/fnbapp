// services/messages-api.service.ts

import axios from 'axios';
import {_get, _post} from '../configs/api-methods.config';
import {
  Message,
  ChatDetailsResponse,
  MessageResponse,
  ChatData,
  SendMessageResponse,
} from '../types/messages-api.type';
import {formatMessage} from '../utils/functions';

export default class MessageService {
  static async fetchChatData(
    chatId: string,
    page: number,
    currentUserId: string,
  ): Promise<ChatData> {
    try {
      const [chatDetailsResponse, messageResponse] = await Promise.all([
        _get<ChatDetailsResponse>(`chat/${chatId}`),
        _get<MessageResponse>(`chat/message/${chatId}?page=${page}`),
      ]);

      const {chat, connectionstatus, unblockStatus} = chatDetailsResponse.data;
      const otherUser = chat.members.find(
        member => member._id !== currentUserId,
      );

      if (!otherUser) {
        throw new Error('Other user not found in the chat members');
      }

      const messages: Message[] = messageResponse.messages.map(message =>
        formatMessage(
          message._id,
          message.content,
          message.sender._id,
          currentUserId,
          message.createdAt,
          message.attachments,
          message.type,
        ),
      );

      return {
        chatDetails: chat,
        messages,
        members: chat.members,
        otherUser: {
          username: `${otherUser.firstName} ${otherUser.lastName}`,
          avatar: otherUser.profilePictures?.secure_url || '',
        },
        connectionStatus: connectionstatus,
        unblockStatus: unblockStatus,
      };
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 403) {
        const responseData = error.response.data;
        const innerData = responseData.data;

        throw {
          status: error.response.status,
          data: innerData,
          unblockStatus: innerData.unblockStatus,
          message: innerData.message,
        };
      }

      console.error('Unexpected error fetching chat data:', error);
      throw error;
    }
  }

  static async sendAttachments(
    chatId: string,
    attachments: string[],
  ): Promise<Message> {
    try {
      const formData = new FormData();
      formData.append('chatId', chatId);

      if (attachments && attachments.length > 0) {
        attachments.forEach(file => {
          formData.append('files', {
            uri: file,
            name: 'attachment',
            type: 'application/octet-stream',
          } as any);
        });
      } else {
        throw new Error('Cannot send a message without attachments');
      }

      const response = await _post<SendMessageResponse>(
        'chat/message',
        formData,
      );

      if (!response.success || !response.message) {
        throw new Error('Failed to send message');
      }

      const {
        _id,
        content,
        sender,
        createdAt,
        attachments: responseAttachments = [],
      } = response.message;

      return formatMessage(
        _id,
        content,
        sender._id,
        sender._id,
        createdAt,
        responseAttachments,
      );
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('Axios error sending message:', error.response?.data);
        throw {
          status: error.response?.status,
          data: error.response?.data,
          message: error.message,
        };
      }

      console.error(
        'Unexpected error sending message with attachments:',
        error,
      );
      throw error;
    }
  }
}