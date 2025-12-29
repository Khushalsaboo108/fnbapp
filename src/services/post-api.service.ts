import {_delete, _get, _post} from '../configs/api-methods.config';
import {
  IDeletePhotosResponse,
  IDeleteVideosResponse,
  IGetPicturesResponse,
  IGetVideosResponse,
  IUploadPhotosResponse,
  IUploadVideosResponse,
} from '../types/post-register-api.type';

export class PostServices {
  /**
   * Get uploaded images of the user.
   * @returns A promise that returns the array of uploaded images or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async getUploadedImages(): Promise<IGetPicturesResponse> {
    try {
      return await _get('post');
    } catch (error) {
      console.error('Error fetching uploaded images: ', error);
      throw error;
    }
  }

  /**
   * Get uploaded images of other user.
   * @param userId User Id of the user.
   * @returns A promise that returns the array of uploaded images or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async getOtherUsersImages(userId: string): Promise<IGetPicturesResponse> {
    if (!userId) {
      console.warn("getOtherUsersImages called with invalid userId");
      return { message: "Invalid userId", data: [] };
    }
  
    try {
      return await _get(`post/${userId}`);
    } catch (error) {
      console.error("Error fetching other user's images: ", error);
      throw error;
    }
  }

  /**
   * Uploads images of the user.
   * @param data Array of image data of the user.
   * @returns A promise that returns the success message or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async uploadImages(data: FormData): Promise<IUploadPhotosResponse> {
    try {
      return await _post('post/upload', data);
    } catch (error) {
      console.error('Error while uploading images: ', error);
      throw error;
    }
  }

  /**
   * Deletes uploaded images of the user.
   * @param fileName fileName of the uploaded image.
   * @returns A promise that returns the success message or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async deleteImages(fileName: string): Promise<IDeletePhotosResponse> {
    try {
      return await _delete(`post/${fileName}`);
    } catch (error) {
      console.error('Error while deleting images: ', error);
      throw error;
    }
  }

  /**
   * Get uploaded videos of the user.
   * @returns A promise that returns the array of uploaded videos or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async getUploadedVideos(): Promise<IGetVideosResponse> {
    try {
      return await _get('videos');
    } catch (error) {
      console.error('Error fetching uploaded videos: ', error);
      throw error;
    }
  }

  /**
   * Get uploaded videos of other user.
   * @param userId User Id of the user.
   * @returns A promise that returns the array of uploaded videos or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async getOtherUsersVideos(userId: string): Promise<IGetVideosResponse> {
    if (!userId) {
      console.warn("getOtherUsersVideos called with invalid userId");
      return { message: "Invalid userId", data: [] };
    }

    try {
      return await _get(`videos/${userId}`);
    } catch (error) {
      console.error("Error fetching other user's videos: ", error);
      throw error;
    }
  }

  /**
   * Uploads videos of the user.
   * @param data Array of video data of the user.
   * @returns A promise that returns the success message or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async uploadVideos(data: FormData): Promise<IUploadVideosResponse> {
    try {
      return await _post('videos/upload', data);
    } catch (error) {
      console.log("Error uploading videos:", error);
      console.error('Error while uploading videos: ', error);
      throw error;
    }
  }

  /**
   * Deletes uploaded videos of the user.
   * @param fileName fileName of the uploaded video.
   * @returns A promise that returns the success message or an error message.
   * @throws If an error occurs during the API call or parsing the response.
   */
  static async deleteVideos(fileName: string): Promise<IDeleteVideosResponse> {
    try {
      return await _delete(`videos/${fileName}`);
    } catch (error) {
      console.error('Error while deleting videos: ', error);
      throw error;
    }
  }
}
