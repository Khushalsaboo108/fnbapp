import {_get, _post} from '../configs/api-methods.config';
import {IFaqResponse} from '../types/help-api.type';

export class FAQServices {
  /**
   * Retrieves the list of FAQs from the API.
   * @returns A promise that resolves to FAQ data of type `IFaqResponse`.
   * @throws Throws an error if the API call fails.
   */
  static async getFAQ(): Promise<IFaqResponse> {
    try {
      return await _get('faq/');
    } catch (error) {
      console.error('Error fetching FAQ: ', error);
      throw error;
    }
  }

  /**
   * Submits a new FAQ entry.
   * @param data Contains the details of the FAQ entry to be added.
   * @returns A promise that resolves to the response of the FAQ submission or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async askFAQ(data: {question: string}): Promise<{message: string}> {
    try {
      return await _post('faq/', data);
    } catch (error) {
      console.error('Error while submitting FAQ: ', error);
      throw error;
    }
  }
}
