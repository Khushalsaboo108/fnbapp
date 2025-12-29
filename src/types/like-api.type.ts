import {TMatchedUser} from './thumb-api.type';

export interface ICreateLikeResponse {
  message: string;
}

export interface IGetLikedByMeResponse {
  message: string;
  data: IGetLikedByMeData[];
}

export interface IGetLikedByMeData {
  _id: string;
  userId: TMatchedUser;
  targetUserId: TMatchedUser;
  createdAt: string;
  updatedAt: string;
  __v: number;
  isLikedByMe: boolean;
  isLikedMe: boolean;
}

export interface IGetLikedMeResponse {
  message: string;
  data: IGetLikedMeData[];
}

export interface IGetLikedMeData {
  _id: string;
  userId: TMatchedUser;
  targetUserId: TMatchedUser;
  createdAt: string;
  updatedAt: string;
  __v: number;
  isLikedByMe: boolean;
  isLikedMe: boolean;
}

export interface IDeleteLikeResponse {
  message: string;
}
