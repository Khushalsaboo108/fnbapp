import {TAppleVerifyResponse, TPurchasePayload} from '../types/flower-api.type';
import {_get, _post} from '../configs/api-methods.config';
import axios from 'axios';

export class FlowersService {
  static async getFlowersCount(): Promise<{totalFlowers: number}> {
    try {
      return await _get('payment/get-flowers');
    } catch (error) {
      console.error('Error fetching flower count:', error);
      throw error;
    }
  }

  static async addFlowers(
    purchase: TPurchasePayload,
  ): Promise<{message: string}> {
    try {
      if (!purchase.purchaseToken && !purchase.transactionReceipt) {
        throw new Error('Missing purchaseToken or transactionReceipt');
      }

      console.log('Sending purchase data:', JSON.stringify(purchase, null, 2));

      const response = await _post('payment/save-payment', purchase);

      return response as {message: string};
    } catch (error) {
      console.error('Request Failed:', error);
      throw error;
    }
  }

  static async sendFlowers(
    targetUserId: string,
    flowersToSend: number,
  ): Promise<{message: string}> {
    try {
      const response = await _post('payment/disperse-payment', {
        targetUserId,
        flowersToSend,
      });
      console.log('disperse-flower-response', response);
      return response as {message: string};
    } catch (error) {
      console.error('Sending flowers failed:', error);
      throw error;
    }
  }

  static async verifyAppleReceipt(
  transactionReceipt: string,
) {
  try {
    const response = await _post('payment/verify-apple', {
      transactionReceipt,
    });
    return response;
  } catch (error: any) {
    console.error(
      'Apple receipt verification failed:',
      error?.response?.data || error.message,
    );
    throw error;
  }
}
}
