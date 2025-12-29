import {_post} from '../configs/api-methods.config';
import { ReportResponse } from '../types/report-api.type';

export class ReportServices {
  /**
   * Reports a user by submitting a report with the provided data.
   * @param data Contains the user ID against whom the report is filed and the report details.
   * @returns A promise that resolves to the report response.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async reportUserAccount(
    data: { against: string; report: string }
  ): Promise<ReportResponse> {
    try {
      return await _post('report/', data);
    } catch (error) {
      console.error('Error while reporting user: ', error);
      throw error;
    }
  }
}
