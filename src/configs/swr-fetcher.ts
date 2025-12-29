import {BlockApiService} from '../services/block-api.service';
import ChatService from '../services/chat-api.service';
import {ConnectionsApiService} from '../services/connections-api.service';
import {EntertainingApiService} from '../services/entertaining-api.service';
import {FAQServices} from '../services/faq-api.service';
import {FlowersService} from '../services/flowers-api.service';
import {LikeApiService} from '../services/like-api.service';
import MessageService from '../services/messages-api.service';
import NotificationService from '../services/notification-api.service';
import {PostServices} from '../services/post-api.service';
import {PromptApiService} from '../services/prompt-api.service';
import {ThumbApiService} from '../services/thumb-api.service';
import TransactionService from '../services/transactions-api.service';
import UserServices from '../services/user-api.service';
import {ChatData} from '../types/messages-api.type';
import {TFilterArguments} from '../types/user-api.type';

export class SwrConf {
  public static readonly Images = {
    post: {
      key: 'post/images',
      fetcher: PostServices.getUploadedImages,
      config: undefined,
    },
    otherUserPost: (userId: string) => ({
      key: `post/${userId}`,
      fetcher: () => PostServices.getOtherUsersImages(userId),
      config: undefined,
    }),
  };

  public static readonly Videos = {
    post: {
      key: 'post/videos',
      fetcher: PostServices.getUploadedVideos,
      config: undefined,
    },
    otherUserPost: (userId: string) => ({
      key: `post/videos/${userId}`,
      fetcher: () => PostServices.getOtherUsersVideos(userId),
      config: undefined,
    }),
  };

  public static readonly User = {
    profile: {
      key: 'profile/current',
      fetcher: UserServices.getCurrentUser,
      config: undefined,
    },
    list: (params: TFilterArguments) => ({
      key: 'list/allUsers',
      fetcher: () => UserServices.getAllUser(params),
      config: undefined,
    }),
    getUserById: (userId: string) => ({
      key: `user/${userId}`,
      fetcher: () => UserServices.getUserById(userId),
      config: undefined,
    }),
    deleteAccount: {
      key: 'user/delete-account',
      fetcher: UserServices.deleteAccount,
      config: undefined,
    },
  };

  public static readonly FAQ = {
    list: {
      key: 'faq/list',
      fetcher: FAQServices.getFAQ,
      config: undefined,
    },
  };

  public static readonly Prompts = {
    getUserPrompts: (userId: string) => ({
      key: `getUserPrompts/${userId}`,
      fetcher: () => PromptApiService.getAllUserPrompts(userId),
      config: undefined,
    }),
    list: {
      key: 'prompt/list',
      fetcher: PromptApiService.getPrompts,
      config: undefined,
    },
  };

  public static readonly Likes = {
    likedByMe: {
      key: '/like/likedbyme',
      fetcher: LikeApiService.getLikedByMe,
      config: undefined,
    },
    likedMe: {
      key: '/like/likedme',
      fetcher: LikeApiService.getLikedMe,
      config: undefined,
    },
    markNotSure: {
      key: '/like/markNotSure',
      fetcher: (targetUserId: string) =>
        LikeApiService.markNotSure(targetUserId),
      config: undefined,
    },
  };

  public static readonly Block = {
    blockUser: {
      key: 'block',
      fetcher: (targetUserId: string) =>
        BlockApiService.blockUser(targetUserId),
      config: undefined,
    },
    unblockUser: {
      key: 'unblock',
      fetcher: (targetUserId: string) =>
        BlockApiService.unblockUser(targetUserId),
      config: undefined,
    },
    list: {
      key: 'block/list',
      fetcher: () => BlockApiService.getBlockedUsers(),
      config: {
        revalidateOnFocus: true,
        revalidateOnReconnect: true,
      },
    },
  };

  public static readonly Thumb = {
    paginate: (
      page: number = 1,
      limit: number = 20,
      type: boolean = false,
    ) => ({
      key: `thumb?page=${page}&limit=${limit}&type=${type}`,
      fetcher: () => ThumbApiService.getThumbs(page, limit, type),
      config: undefined,
    }),
  };

  public static readonly Connections = {
    get: {
      key: 'connections',
      fetcher: ConnectionsApiService.getAllConnections,
      config: undefined,
    },
  };

  public static readonly Entertaining = {
    get: {
      key: 'entertain/current',
      fetcher: EntertainingApiService.getMyEntertainingEvent,
      config: undefined,
    },
    list: (params: {km: number; page: number; limit: number}) => ({
      key: 'entertain/list',
      fetcher: () => EntertainingApiService.getOtherEntertainingEvent(params),
      config: undefined,
    }),
  };

  public static readonly Notifications = {
    list: {
      key: 'user/notifications',
      fetcher: NotificationService.fetchNotifications,
      config: undefined,
    },
  };

  public static readonly SentRequests = {
    list: {
      key: () => 'user/sent-requests',
      fetcher: () => ThumbApiService.fetchSentRequests(),
      config: undefined,
    },
  };

  public static readonly Chat = {
    list: (firstName: string, currentUserId: string) => ({
      key: firstName ? `chat?firstName=${firstName}` : 'chat',
      fetcher: () => ChatService.fetchChats(firstName, currentUserId),
      config: undefined,
    }),
  };

  public static readonly Messages = {
    chatData: (chatId: string, page: number, currentUserId: string) => ({
      key: `chatData/${chatId}?page=${page}`,
      fetcher: async (): Promise<ChatData> => {
        const {
          chatDetails,
          messages,
          members,
          otherUser,
          connectionStatus,
          unblockStatus,
        } = await MessageService.fetchChatData(chatId, page, currentUserId);

        return {
          chatDetails,
          messages,
          members,
          otherUser,
          connectionStatus,
          unblockStatus,
        };
      },
      config: undefined,
    }),
  };

  public static readonly Transactions = {
    list: (page: number, limit: number) => ({
      key: `transactions?page=${page}&limit=${limit}`,
      fetcher: () => TransactionService.fetchTransactions(page, limit),
      config: undefined,
    }),
  };

  public static readonly Flowers = {
    count: {
      key: 'flowers/count',
      fetcher: FlowersService.getFlowersCount,
      config: undefined,
    },
  };
}