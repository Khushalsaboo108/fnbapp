import {TMatchedUser} from './thumb-api.type';

export interface IGetAllConnections {
  message: string;
  data: TMatchedUser[];
  pagination: {
    currentPage: number;
    pageSize: number;
    totalPages: number;
    totalItems: number;
  };
}
