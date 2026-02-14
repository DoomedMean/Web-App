export interface TransactionType {
  transactionTypeID: number;
  transactionTypeCode: string;
  transactionTypeName: string;
  description?: string | null;
  affectStock: boolean;
}