import {_get} from '../configs/api-methods.config';
import {
  INotificationResponse,
  Notification,
} from '../types/notification-api.type';

export default class NotificationService {
  /**
   * Fetches notifications for the current user.
   * @returns A promise that resolves to an array of notifications.
   */
  static async fetchNotifications(): Promise<Notification[]> {
    try {
      const response = await _get<INotificationResponse>('user/notifications');
      console.log('API Response:', response?.pendingRequests);
  
      const pendingRequests = Array.isArray(response?.pendingRequests) ? response.pendingRequests : [];
  
      return pendingRequests
        .filter(request => request?.status === 'pending')
        .map(request => ({
          id: request?.user1?._id || 'unknown',
          message: `${request?.user1?.firstName || 'Unknown User'} has sent you a connection request.`,
          profileImage: request?.user1?.profilePictures?.secure_url || '',
        }));
    } catch (error) {
      console.error("Error fetching notifications:", error);
      return [];
    }
  }  
}
