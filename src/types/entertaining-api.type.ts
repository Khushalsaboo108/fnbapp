import {LatLng} from 'react-native-maps';
import {ICurrentUserResponse} from './user-api.type';

export interface ICreateEntertainingEvent {
  message: string;
}

export interface IGetMyEntertainingEvent {
  message: string;
  data: TEntertainingEvent;
}

export type TEntertainingEvent = {
  coordinates: {
    latitude: number;
    longitude: number;
  };
  _id: string;
  userId: string;
  __v: number;
  address: string;
  createdAt: string;
  endTime: string;
  landmark: string;
  startTime: string;
  updatedAt: string;
  venue: string;
};

export interface IDeleteMyEntertainingEventResponse {
  message: string;
}

export interface IGetOtherEntertainingEvent {
  data: TGetOtherEventData[];
  page: number;
  limit: number;
  totalResults: number;
}

export type TGetOtherEventData = {
  coordinates: LatLng;
  _id: string;
  userId: ICurrentUserResponse;
  __v: number;
  address: string;
  createdAt: Date;
  endTime: Date;
  landmark: string;
  startTime: Date;
  updatedAt: Date;
  venue: string;
  distance: string;
};
