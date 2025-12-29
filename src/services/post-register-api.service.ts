import {_post} from '../configs/api-methods.config';
import {
  ICompleteProfileResponse,
  ISelectPreferredGenderResponse,
  ISelectRoleResponse,
} from '../types/post-register-api.type';

class PostRegisterServices {
  /**
   * Selects the user's role using provided credentials.
   * @param data role for selecting user's role.
   * @returns A promise that helps defining role of particular user.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async selectRole(data: {role: string}): Promise<ISelectRoleResponse> {
    try {
      return await _post('auth/select-role', data);
    } catch (error) {
      console.error('Error while selecting role: ', error);
      throw error;
    }
  }

  /**
   * Selects the user's preferred gender using provided credentials.
   * @param data preferred gender of the user.
   * @returns A promise that helps defining preferred gender for particular user.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async selectPreferredGender(data: {
    preferredGender: string;
  }): Promise<ISelectPreferredGenderResponse> {
    try {
      return await _post('auth/select-preferred-gender', data);
    } catch (error) {
      console.error('Error while selecting preferred gender: ', error);
      throw error;
    }
  }

  /**
   * Serves basic information of the user using the provided credentials.
   * @param data first name, last name, gender, dob and profile image of the user.
   * @returns A promise that helps resolving basic profile information of particular user.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async completeProfile(
    data: FormData,
  ): Promise<ICompleteProfileResponse> {
    try {
      return await _post('auth/complete-profile', data);
    } catch (error) {
      console.error('Error while completing profile: ', error);
      throw error;
    }
  }
}

export default PostRegisterServices;
