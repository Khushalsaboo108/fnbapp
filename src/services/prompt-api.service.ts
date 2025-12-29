import {_delete, _get, _patch, _post} from '../configs/api-methods.config';
import {
  ICreatePromptResponse,
  IDeletePromptResponse,
  IPromptResponse,
  IUpdatePromptResponse,
  IUserPromptsResponse,
} from '../types/prompt-api.type';

export class PromptApiService {
  /**
   * Fetches all prompt questions.
   * @returns A promise that resolves to the list of prompt questions or an error message.
   * @throws If an error occurs during the API call.
   */
  static async getPrompts(): Promise<IPromptResponse> {
    try {
      return await _get('prompt/all');
    } catch (error) {
      console.error('Error fetching prompt questions: ', error);
      throw error;
    }
  }

  /**
   * Stores the answers o prompts.
   * @param promptData Prompt Id and its Answer for the new prompt to be created.
   * @returns A promise that resolves to the response of the API or an error message.
   * @throws If an error occurs during the API call.
   */
  static async createPrompt(data: {
    promptId: string;
    answer: string;
  }): Promise<ICreatePromptResponse> {
    try {
      return await _post('prompt/', data);
    } catch (error) {
      console.error('Error storing prompt answers: ', error);
      throw error;
    }
  }

  /**
   * Fetches a prompt by ID from the API.
   * @param promptId The ID of the prompt to fetch.
   * @returns A promise that resolves to the prompt data or an error message.
   * @throws If an error occurs during the API call.
   */
  static async getAllUserPrompts(
    userId: string,
  ): Promise<IUserPromptsResponse> {
    try {
      return await _get(`prompt/${userId}`);
    } catch (error) {
      console.error('Error fetching prompts with userId: ', error);
      throw error;
    }
  }

  /**
   * Updates an existing prompt using Id.
   * @param promptId Id of the prompt to update.
   * @param data Answer for the prompt.
   * @returns A promise that resolves to the updation of prompt or an error message.
   * @throws If an error occurs during the API call.
   */
  static async updatePrompt(
    promptId: string,
    data: {answer: string},
  ): Promise<IUpdatePromptResponse> {
    try {
      return await _patch(`prompt/${promptId}`, data);
    } catch (error) {
      console.error('Error updating prompt: ', error);
      throw error;
    }
  }

  /**
   * Deletes a prompt using Id.
   * @param promptId Id of the prompt to update.
   * @returns A promise that resolves to the deletion of prompt or an error message.
   * @throws If an error occurs during the API call.
   */
  static async deletePrompt(promptId: string): Promise<IDeletePromptResponse> {
    try {
      return await _delete(`prompt/${promptId}`);
    } catch (error) {
      console.error('Error updating prompt: ', error);
      throw error;
    }
  }
}
