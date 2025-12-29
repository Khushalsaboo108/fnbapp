import {_post} from '../configs/api-methods.config';
import {
  IForgotPasswordResponse,
  ILoginResponse,
  IRegisterResponse,
  IResetPasswordResponse,
  IVerifyEmailResponse,
} from '../types/auth-api.type';
import {getFCMToken} from '../utils/functions';

class AuthServices {
  /**
   * Performs sign in with provided credentials.
   * @param data email and password for sign in.
   * @returns A promise that resolves to the authentication token or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async signIn(data: {
    email: string;
    password: string;
    fcmToken?: string;
  }): Promise<ILoginResponse> {
    try {
      const fcmToken = await getFCMToken();
      if (fcmToken) {
        data = {...data, fcmToken};
      }
      return await _post('auth/login', data);
    } catch (error) {
      console.error('Error while login: ', error);
      throw error;
    }
  }

  /**
   * Performs sign up with provided credentials.
   * @param data email and password for sign up.
   * @returns A promise that resolves to the authentication token or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async signUp(data: {
    email: string;
    password: string;
    fcmToken?: string;
  }): Promise<IRegisterResponse> {
    try {
      const fcmToken = await getFCMToken();
      if (fcmToken) {
        data = {...data, fcmToken};
      }
      return await _post('auth/register', data);
    } catch (error) {
      console.error('Error while register: ', error);
      throw error;
    }
  }

  /**
   * Verifies the provided email with the provided OTP.
   * @param data email and otp for verifying email.
   * @returns A promise that verifies the email for sign up and resolves to the authentication token.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async verifyEmail(data: {
    email: string;
    otp: string;
  }): Promise<IVerifyEmailResponse> {
    try {
      return await _post('auth/verify-email', data);
    } catch (error) {
      console.error('Error while verifying email: ', error);
      throw error;
    }
  }

  /**
   * Verifies email for resetting password using provided credentials.
   * @param data email for resetting password.
   * @returns A promise that verifies the email for resetting password if user forgets its password.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async forgetPassword(data: {
    email: string;
  }): Promise<IForgotPasswordResponse> {
    try {
      return await _post('auth/forget-password', data);
    } catch (error) {
      console.error('Error while verifying email for reset: ', error);
      throw error;
    }
  }

  /**
   * Sets new password using provided credentials.
   * @param data password to set new password.
   * @returns A promise that sets new password if user forgets its password.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async resetPassword(
    data: {password: string},
    accessToken: string,
  ): Promise<IResetPasswordResponse> {
    try {
      return await _post('auth/reset-password', data, accessToken);
    } catch (error) {
      console.error('Error while resetting password: ', error);
      throw error;
    }
  }
}

export default AuthServices;
