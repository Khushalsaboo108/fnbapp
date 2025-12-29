import { _get } from '../configs/api-methods.config';
import { TransactionResponse } from '../types/transactions-api.type';

export default class TransactionService {
  /**
   * Fetches transactions for the current user.
   * @param page - The current page number.
   * @param limit - The number of transactions per page.
   */
  static async fetchTransactions(page: number, limit: number = 10): Promise<TransactionResponse> {
    try {
      const response = await _get<TransactionResponse>(`/payment/transactions?page=${page}&limit=${limit}`);
      console.log("Fetched Transactions from API:", response);
      return response;
    } catch (error) {
      console.error('Error fetching transactions:', error);
      throw error;
    }
  }
}
