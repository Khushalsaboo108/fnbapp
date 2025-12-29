import {IStorage} from './image.type';
import { IVideoStorage } from './video.type';

export interface ISelectRoleResponse {
  message: string;
}

export interface ICompleteProfileResponse {
  message: string;
}

export interface ISelectPreferredGenderResponse {
  message: string;
}

export interface IGetPicturesResponse {
  message: string;
  data: IStorage[];
}

export interface IUploadPhotosResponse {
  message: string;
  data: IStorage;
}

export interface IDeletePhotosResponse {
  message: string;
}

export interface IGetVideosResponse {
  message: string;
  data: IVideoStorage[];
}

export interface IUploadVideosResponse {
  message: string;
  data: IVideoStorage[];
}

export interface IDeleteVideosResponse {
  message: string;
}