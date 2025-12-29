import {IStorage} from './image.type';

export interface Notification {
  id: string;
  message: string;
  profileImage: string;
  isRead?: boolean;
}

interface PendingRequest {
  _id: string;
  user1: {
    _id: string;
    firstName: string;
    id: string;
    profilePictures: IStorage;
  };
  user2: string; // Assuming user2 is just an ID, but it could be another User object if needed
  status: string;
  createdAt: string; // ISO string date
  updatedAt: string; // ISO string date
  __v: number;
}

export interface INotificationResponse {
  success: boolean;
  pendingRequests: PendingRequest[];
}
