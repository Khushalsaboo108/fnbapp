export type TPurchasePayload = {
    productId: string;
    transactionId: string;
    purchaseToken?: string;
    transactionReceipt?: string;
    transactionDate: string;
    quantity: number;
};

export type TAppleVerifyResponse = {
  verified: boolean;
  data?: {
    productId: string;
    transactionId: string;
    purchaseDate: string;
    originalTransactionId: string;
  };
  error?: string;
  details?: any;
};
