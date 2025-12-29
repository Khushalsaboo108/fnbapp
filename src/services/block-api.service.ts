import {_post, _get} from '../configs/api-methods.config';

export class BlockApiService {
  /**
   * Blocks a user.
   * @param targetUserId The ID of the user to block.
   * @returns A promise resolving to the API response.
   * @throws If an error occurs during the API call.
   */
  static async blockUser(targetUserId: string): Promise<any> {
    try {
      return await _post('block', {targetUserId});
    } catch (error) {
      console.error('Error blocking user:', error);
      throw error;
    }
  }

  /**
   * Unblocks a user.
   * @param targetUserId The ID of the user to unblock.
   * @returns A promise resolving to the API response.
   * @throws If an error occurs during the API call.
   */
  static async unblockUser(targetUserId: string): Promise<any> {
    try {
      return await _post('block/unblock', {targetUserId});
    } catch (error) {
      console.error('Error unblocking user:', error);
      throw error;
    }
  }

  /**
   * Gets all blocked users.
   * @returns A promise resolving to the list of blocked users.
   * @throws If an error occurs during the API call.
   */
  static async getBlockedUsers(): Promise<any> {
    try {
      return await _get('block');
    } catch (error) {
      console.error('Error fetching blocked users:', error);
      throw error;
    }
  }
}