import {LatLng} from 'react-native-maps';
import {IStorage} from './image.type';

export interface IThumbApiResponse {
  message: string;
  data: IThumb[];
  pagination: {
    currentPage: number;
    pageSize: number;
    totalPages: number;
    totalItems: number;
  };
}

export type TMatchedUser = {
  profilePictures: IStorage;
  _id: string;
  email: string;
  isVerified: boolean;
  profileCompletion: number;
  status: string;
  fcmToken?: string;
  createdAt: Date;
  updatedAt: Date;
  role: string;
  dateOfBirth: Date;
  firstName: string;
  gender: string;
  lastName: string;
  preferredGender: string;
  locations: Array<{
    coordinates: LatLng;
    _id: string;
    userId: string;
    type: string;
    address: string;
  }>;
  id: string;
};

export interface IThumb {
  _id: string;
  userId: TMatchedUser;
  targetUserId: TMatchedUser;
  type: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export type UserRole = 'CUSTOMER' | 'ADMIN' | 'ENTERTAINER';
export type Gender = 'MALE' | 'FEMALE' | 'OTHER';
export type PreferredGender = 'MALE' | 'FEMALE' | 'EVERYONE';

export interface IRemoveConnectionResponse {
  message: string;
}
