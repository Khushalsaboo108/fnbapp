import {_delete, _get, _patch, _post} from '../configs/api-methods.config';
import {
  IFeedbackResponse,
  IUpdateProfile,
  IUpdateProfileResponse,
  IUpdateProfilePictureResponse,
  ICurrentUserResponse,
  IGetAllUsersResponse,
  IAllUsersData,
} from '../types/user-api.type';

class UserServices {
  /**
   * Get current user's data.
   * @returns A promise that returns the user's data or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async getCurrentUser(): Promise<ICurrentUserResponse> {
    try {
      return await _get('user/current');
    } catch (error) {
      console.error('Error while fetching current user: ', error);
      throw error;
    }
  }

  /**
   * Get current user's data.
   * @params Contains the data on basis of which it can filter the users.
   * @returns A promise that returns the user's data or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async getAllUser(params: any): Promise<IGetAllUsersResponse> {
    try {
      return await _get('user/', params);
    } catch (error) {
      console.error('Error while fetching all user: ', error);
      throw error;
    }
  }

  /**
   * Get a user's data by ID.
   * @param userId The unique identifier of the user.
   * @returns A promise that resolves to the user's data or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async getUserById(userId: string): Promise<IAllUsersData> {
    try {
      return await _get(`user/${userId}`);
    } catch (error) {
      console.error('Error while fetching user by ID: ', error);
      throw error;
    }
  }

  /**
   * Updates user's profile image.
   * @param formData Form data containing the new profile image.
   * @returns A promise that resolves the updation of new profile image.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async updateProfilePicture(
    formData: FormData,
  ): Promise<IUpdateProfilePictureResponse> {
    try {
      return await _patch('user/update-profile-picture', formData);
    } catch (error) {
      console.error("Error while updating user's profile image: ", error);
      throw error;
    }
  }

  /**
   * Update user's profile data.
   * @param profileData The updated profile data to send to the server.
   * @returns A promise that resolves with the updated user's profile or an error message.
   * @throws If an error occurs during the API call.
   */
  static async updateProfile(
    data: IUpdateProfile,
  ): Promise<IUpdateProfileResponse> {
    try {
      return await _post<IUpdateProfileResponse>('/auth/update-profile', data);
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  }

  /**
   * Submit user feedback.
   * @param feedback The feedback text to send to the server.
   * @returns A promise that resolves with a success message or an error.
   * @throws If an error occurs during the API call.
   */
  static async submitFeedback(feedback: string): Promise<IFeedbackResponse> {
    try {
      return await _post<IFeedbackResponse>('/feedback', {feedback});
    } catch (error) {
      console.error('Error submitting feedback:', error);
      throw error;
    }
  }

  /**
   * Delete current user's account.
   * @returns A promise that resolves when the account is deleted.
   * @throws If an error occurs during the API call.
   */
  static async deleteAccount(): Promise<void> {
    try {
      await _delete('user/delete-account');
    } catch (error) {
      console.error('Error deleting account:', error);
      throw error;
    }
  }
}

export default UserServices;
