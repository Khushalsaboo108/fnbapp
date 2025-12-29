import {LatLng} from 'react-native-maps';
import {_delete, _get, _post} from '../configs/api-methods.config';
import {
  ICreateEntertainingEvent,
  IDeleteMyEntertainingEventResponse,
  IGetMyEntertainingEvent,
  IGetOtherEntertainingEvent,
} from '../types/entertaining-api.type';

export class EntertainingApiService {
  /**
   * Create entertaining event for current user.
   * @data Contains the details of the entertaining event to be created.
   * @returns A promise that creates the entertaining event or gives an error message.
   * @throws If an error occurs during the API call.
   */
  static async createEntertainingEvent(data: {
    venue: string;
    address: string;
    landmark: string;
    startTime: Date;
    endTime: Date;
    coordinates: LatLng;
  }): Promise<ICreateEntertainingEvent> {
    try {
      return await _post('entertain', data);
    } catch (error) {
      console.error('Error creating entertaining status: ', error);
      throw error;
    }
  }

  /**
   * Get the details of the entertaining event created by the current user.
   * @returns A promise that gets the details of the entertaining event or gives an error message.
   * @throws If an error occurs during the API call.
   */
  static async getMyEntertainingEvent(): Promise<IGetMyEntertainingEvent> {
    try {
      return await _get('entertain/ones');
    } catch (error) {
      console.error('Error getting current entertaining status: ', error);
      throw error;
    }
  }

  /**
   * Delete the entertaining event created by the current user.
   * @params eventId Contains the ID of the entertaining event to be deleted.
   * @returns A promise that deletes the entertaining event or gives an error message.
   * @throws If an error occurs during the API call.
   */
  static async deleteMyEntertainingEvent(
    eventId: string,
  ): Promise<IDeleteMyEntertainingEventResponse> {
    try {
      return await _delete(`entertain/${eventId}`);
    } catch (error) {
      console.error('Error deleting current entertaining status: ', error);
      throw error;
    }
  }

  /**
   * Get the details of the entertaining event created by other users.
   * @returns A promise that gets the details of the entertaining event or gives an error message.
   * @params km Contains the radius in kilometers and pagination content to search for entertaining events.
   * @throws If an error occurs during the API call.
   */
  static async getOtherEntertainingEvent(params: {
    km: number;
    page: number;
    limit: number;
  }): Promise<IGetOtherEntertainingEvent> {
    try {
      return await _get('entertain/', params);
    } catch (error) {
      console.error('Error getting current entertaining status: ', error);
      throw error;
    }
  }
}
