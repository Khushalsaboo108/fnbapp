export interface ICurrentUserResponseLocation {
  type: string;
  address: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
}

export interface IAddLocationResponse {
  userId: number;
  type: string;
  address: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  _id: string;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
}
