  export interface StockMovement {
  movementID: number;
  locationID: number;
  locationCode: string;
  locationName: string;
  productID: number;
  productCode: string;
  productName: string;
  movementDate: Date;
  transactionID: number;
  transactionNo: string;
  transactionTypeID: number;
  transactionTypeName: string;
  qty: number;
  baseUoM: string;
}

export interface StockMovementRequest {
  page: number;
  pageSize: number;
  searchTerm?: string | null;
  locationID?: number | null;
  transactionTypeID?: number | null;
  dateFrom?: Date | null;
  dateTo?: Date | null;
}