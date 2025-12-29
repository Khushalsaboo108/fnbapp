import {LatLng} from 'react-native-maps';
import {IStorage} from './image.type';
import {TEntertainingEvent} from './entertaining-api.type';

export interface ICurrentUserResponse {
  _id: string;
  email: string;
  profilePictures?: IStorage;
  isVerified?: boolean;
  otp?: string;
  profileCompletion: number;
  __v?: number;
  dateOfBirth: string;
  firstName: string;
  gender: string;
  lastName: string;
  role?: string;
  phoneNumber?: string;
  about?: string;
  preferredGender?: string;
  status: string;
  coordinates?: LatLng;
  distance: string;
  isLike?: boolean;
  thumbsStatus?: boolean;
  entertainId: TEntertainingEvent[];
}

export interface IUpdateProfile {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  about: string;
}

export interface IUpdateProfileResponse {
  success: boolean;
  message: string;
}

export interface IFeedbackResponse {
  success: boolean;
  message: string;
}
export interface IUpdateProfilePictureResponse {
  message: string;
}

export interface IGetAllUsersResponse {
  data: IAllUsersData[];
  page: number;
  limit: number;
  totalResults: number;
  status: boolean;
}

export type IAllUsersData = {
  coordinates: LatLng;
  _id: string;
  userId: ICurrentUserResponse;
  type: string;
  address: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  distance: string;
  isLike: boolean;
};

export type TFilterArguments = {
  km?: number;
  gender?: string | null;
  age?: number[];
  page?: number;
  limit?: number;
  role?: string;
  address?: string;
};
