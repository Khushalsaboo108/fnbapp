import {_delete, _get, _post} from '../configs/api-methods.config';
import {
  PendingRequest,
} from '../types/sent-request-api.type';
import {
  IRemoveConnectionResponse,
  IThumbApiResponse,
  TMatchedUser,
} from '../types/thumb-api.type';

export class ThumbApiService {
  /**
   * Sends a thumb up or down to a user.
   * @param data Contains the targetUserId and type (true = up, false = down).
   * @returns A promise resolving to the API response.
   */
  static async setThumbsUpAndDown(data: {
    targetUserId: string;
    type: boolean;
  }): Promise<IThumbApiResponse> {
    try {
      return await _post('/thumb/', data);
    } catch (error) {
      console.error('Error sending thumb action: ', error);
      throw error;
    }
  }

  /**
   * Fetches paginated thumbs data.
   * @param page The page number.
   * @param limit The number of records per page.
   * @param type The type of thumb (true = up, false = down).
   * @returns A promise resolving to the paginated thumb data.
   */
  static async getThumbs(
    page: number,
    limit: number,
    type: boolean,
  ): Promise<IThumbApiResponse> {
    try {
      return await _get('/thumb/', {page, limit, type});
    } catch (error) {
      console.error('Error fetching thumbs data: ', error);
      throw error;
    }
  }

  /**
   * Removes a connection by user ID.
   * @param targetUserId The ID of the user whose connection should be removed.
   * @returns A promise resolving to the removal response.
   */
  static async removeConnection(
    targetUserId: string,
  ): Promise<IRemoveConnectionResponse> {
    try {
      return await _delete(`thumb/${targetUserId}`);
    } catch (error) {
      console.error('Error removing connection: ', error);
      throw error;
    }
  }

  /**
   * Fetches sent connection requests.
   * @returns A promise resolving to an array of sent requests.
   */
  static async fetchSentRequests(): Promise<TMatchedUser[]> {
    try {
      const response = await _get<{
        message?: string;
        sentRequests?: PendingRequest[];
      }>('user/sent-requests');
      console.log('API Response:', response);

      if (!response?.sentRequests) {
        console.log('Sent requests:', response.message || 'Unknown error');
        return [];
      }

      return response.sentRequests.map(request => ({
        ...request.user2,
        locations: request.user2?.locations ?? [],
      })) as TMatchedUser[];
    } catch (error) {
      console.error('Error fetching sent requests:', error);
      return [];
    }
  }
}
