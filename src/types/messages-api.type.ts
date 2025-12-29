export type User = {
  _id: string;
  username?: string;
  firstName: string;
  lastName: string;
  profilePictures?: {
    secure_url: string;
  };
};

export type Attachment = {
  _id: string;
  public_id: string;
  secure_url: string;
};

export type Message = {
  _id: string;
  text: string;
  sender: 'incoming' | 'outgoing';
  time: string;
  date: Date;
  attachments?: Attachment[];
  type?: string;
};

export type ChatDetails = {
  _id: string;
  name: string;
  members: User[];
  createdAt: string;
  updatedAt: string;
  creator: string;
};

export type ChatDetailsResponse = {
  success: boolean;
  data: {
    chat: ChatDetails;
    connectionstatus: 'accepted' | 'pending' | 'rejected' | 'blocked';
    unblockStatus?: boolean;
  };
};

export type MessageResponse = {
  success: boolean;
  messages: Array<{
    _id: string;
    content: string;
    sender: User;
    createdAt: string;
    attachments?: Attachment[];
    type?: string;
  }>;
  totalPages: number;
};

export type ChatData = {
  chatDetails: ChatDetails;
  messages: Message[];
  members: User[];
  otherUser: {
    username: string;
    avatar: string;
  };
  connectionStatus: 'accepted' | 'pending' | 'rejected' | 'blocked';
  unblockStatus?: boolean;
};

export type SendMessageResponse = {
  success: boolean;
  message: {
    _id: string;
    content: string;
    sender: User;
    createdAt: string;
    attachments?: Attachment[];
  };
};