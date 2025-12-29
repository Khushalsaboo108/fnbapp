import {_delete, _get, _post} from '../configs/api-methods.config';
import {
  ICreateLikeResponse,
  IDeleteLikeResponse,
  IGetLikedByMeResponse,
  IGetLikedMeResponse,
} from '../types/like-api.type';

export class LikeApiService {
  /**
   * Creates a like.
   * @param data The data for the like creation.
   * @returns A promise that resolves to the response of the API or an error message.
   * @throws If an error occurs during the API call.
   */
  static async createLike(data: {
    targetUserId: string;
  }): Promise<ICreateLikeResponse> {
    try {
      return await _post('like/', data);
    } catch (error) {
      console.error('Error creating like: ', error);
      throw error;
    }
  }

  /**
   * Fetches likes by the current user.
   * @returns A promise that resolves to the response of the API or an error message.
   * @throws If an error occurs during the API call.
   */
  static async getLikedByMe(): Promise<IGetLikedByMeResponse> {
    try {
      return await _get('like/likedbyme');
    } catch (error) {
      console.error('Error fetching liked by me: ', error);
      throw error;
    }
  }

  /**
   * Fetches users who have liked the current user.
   * @returns A promise that resolves to the response of the API or an error message.
   * @throws If an error occurs during the API call.
   */
  static async getLikedMe(): Promise<IGetLikedMeResponse> {
    try {
      return await _get('like/likedme');
    } catch (error) {
      console.error('Error fetching users who liked me: ', error);
      throw error;
    }
  }

  /**
   * Deletes a like using Id.
   * @param likeId Id of the like to update.
   * @returns A promise that resolves to the deletion of prompt or an error message.
   * @throws If an error occurs during the API call.
   */
  static async deleteLike(targetUserId: string): Promise<IDeleteLikeResponse> {
    try {
      return await _delete(`like/${targetUserId}`);
    } catch (error) {
      console.error('Error deleting like: ', error);
      throw error;
    }
  }

  /**
   * Marks a user as "Not Sure".
   * @param targetUserId The ID of the user to mark as not sure.
   * @returns A promise resolving to the API response.
   */
  static async markNotSure(targetUserId: string): Promise<any> {
    try {
      return await _post('like/markNotSure', {targetUserId});
    } catch (error) {
      console.error('Error marking user as not sure:', error);
      throw error;
    }
  }
}