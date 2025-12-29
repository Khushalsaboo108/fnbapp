export interface Chat {
  _id: string;
  username: string;
  avatar?: string;
  lastMessage: string;
  lastMessageTimestamp?: number | null;
  active: boolean;
  highlighted?: boolean;
  unreadCount?: number;
}

export type ChatAPIResponse = {
  success: boolean;
  message?: string;
  chats: {
    _id: string;
    firstname: string;
    lastname: string;
    avatar: string;
    members: string[];
  }[];
};

export type SelectedChats = {
  [key: string]: boolean;
};

export interface AlertData {
  chatId: string;
  message?: string;
  content?: string;
  members?: string[];
  [key: string]: any;
}
