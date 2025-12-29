import {_get} from '../configs/api-methods.config';
import {IGetAllConnections} from '../types/connections-api.type';

export class ConnectionsApiService {
  /**
   * Get all connections for current user.
   * @returns A promise that resolves to the list of all the connections or an error message.
   * @throws If an error occurs during the API call.
   */
  static async getAllConnections(): Promise<IGetAllConnections> {
    try {
      return await _get('connections');
    } catch (error) {
      console.error('Error fetching connections: ', error);
      throw error;
    }
  }
}
