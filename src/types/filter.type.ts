export type TLocationType = 'Home' | 'Work' | 'Other';

export interface ILocation {
  type: TLocationType;
  address: string;
  coordinates: { latitude: number; longitude: number };
}

export interface TFilterSettings {
  gender: string | null;
  age: number[];
  km: number;
  role?: string;
  page?: number;
  limit?: number;
  address?: string;
  location?: ILocation;
}