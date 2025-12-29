import {_post} from '../configs/api-methods.config';
import {IOAuthResponse, TOAuthType} from '../types/oauth-api.type';
import {getFCMToken} from '../utils/functions';

class OAuthServices {
  /**
   * Performs sign in using OAuth.
   * @param data .
   * @returns A promise that resolves to the authentication token or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async oAuthSignIn(data: {
    email?: string;
    id: string;
    type: TOAuthType | string;
    fcmToken?: string;
  }): Promise<IOAuthResponse> {
    try {
      const fcmToken = await getFCMToken();
      if (fcmToken) {
        data = {...data, fcmToken};
      }
      return await _post('oauth/login', data);
    } catch (error) {
      console.error('Error while oAuth login: ', error);
      throw error;
    }
  }

  /**
   * Performs sign up using OAuth.
   * @param data email and password for sign up.
   * @returns A promise that resolves to the authentication token or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async oAuthSignUp(data: {
    email?: string;
    id: string;
    type: TOAuthType;
    fcmToken?: string;
    firstName?: string;
    lastName?: string;
  }): Promise<IOAuthResponse> {
    try {
      const fcmToken = await getFCMToken();
      if (fcmToken) {
        data = {...data, fcmToken};
      }
      return await _post('oauth/register', data);
    } catch (error) {
      console.error('Error while oAuth register: ', error);
      throw error;
    }
  }
}

export default OAuthServices;