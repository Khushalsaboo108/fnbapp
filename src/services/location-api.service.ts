import {_post} from '../configs/api-methods.config';
import {
  IAddLocationResponse,
  ICurrentUserResponseLocation,
} from '../types/location-api.type';

export class LocationServices {
  /**
   * Sets user location using provided credentials.
   * @param data email and password for sign in.
   * @returns A promise that resolves to the authentication token or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async setUserLocation(
    data: ICurrentUserResponseLocation,
  ): Promise<IAddLocationResponse> {
    try {
      return await _post('location/add', data);
    } catch (error) {
      console.error('Error while adding user location: ', error);
      throw error;
    }
  }
}
