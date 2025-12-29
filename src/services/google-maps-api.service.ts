import {LatLng} from 'react-native-maps';
import axios from 'axios';
import {GOOGLE_MAPS_API_KEY, GOOGLE_MAPS_BASE_URL} from '../constants/const';
import {IGeocodingResponse} from '../types/google-maps-api.type';

export class GoogleMapsServices {
  /**
   * Construct the URL for Google Maps Geocoding API.
   * @param coordinates latitude and longitude for fetching details.
   * @returns A string representing the API endpoint URL.
   */
  private static url = (coordinates: LatLng) =>
    `${GOOGLE_MAPS_BASE_URL}?latlng=${coordinates.latitude},${coordinates.longitude}&key=${GOOGLE_MAPS_API_KEY}`;

  /**
   * Remove Plus Code (like "72H5+6G9") from the formatted address if present.
   * @param formattedAddress The formatted address from the Google Maps response.
   * @returns The address with Plus Code removed, if present.
   */
  private static removePlusCode(formattedAddress: string): string {
    return formattedAddress.replace(/\b\w{4}\+\w{3,}\b/g, '').trim();
  }

  /**
   * Extract the state from address components.
   * @param addressComponents Array of address components from the API response.
   * @returns The state name if found, or an empty string.
   */
  private static getState(addressComponents: any[]): string {
    const stateComponent = addressComponents.find(component =>
      component.types.includes('administrative_area_level_1'),
    );
    return stateComponent ? stateComponent.long_name : '';
  }

  /**
   * Get user's location details using provided coordinates.
   * @param coordinates latitude and longitude for fetching details.
   * @returns A promise that resolves to location details or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async getLocationDetails(
    coordinates: LatLng,
    getState?: boolean,
  ): Promise<string> {
    try {
      const response: IGeocodingResponse = (
        await axios.get(this.url(coordinates))
      ).data;
      if (getState) {
        return this.getState(response.results[0].address_components);
      }
      return this.removePlusCode(response.plus_code.compound_code);
    } catch (error) {
      console.error("Error while fetching user's location details: ", error);
      throw error;
    }
  }
}
