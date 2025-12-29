export interface Transaction {
    productId: string;
    transactionId: string;
    purchaseToken: string;
    transactionDate: string;
    quantity: number;
    flowersCount: number;
    paymentType: string;
  }
  
  export interface TransactionResponse {
    userId: string;
    totalTransactions: number;
    totalPages: number;
    currentPage: number;
    transactions: Transaction[];
  }
  