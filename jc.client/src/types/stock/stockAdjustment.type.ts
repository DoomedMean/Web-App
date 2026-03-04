  export interface StockAdjustment {
  stockAdjustmentID?: number;
  stockAdjustmentNo?: string;
  locationID: number;
  locationCode: string;
  locationName: string;
  reasonID: number;
  reasonCode: string;
  reasonName: string;
  description?: string;
  createdAt?: Date;
  details?: StockAdjustmentDetail[];
}

export interface StockAdjustmentDetail {
  stockAdjustmentDetailID?: number;
  stockAdjustmentID?: number;
  productID: number;
  productCode: string;
  productName: string;
  qtyBase: number;
}

export interface StockAdjustmentForm {
  stockAdjustmentID?: number;
  stockAdjustmentNo?: string;
  locationID: number,
  reasonID: number,
  description?: string,
  details: StockAdjustmentDetailForm[];
};

export interface StockAdjustmentDetailForm {
  productID: number;
  adjustmentType: string;
  qtyBase: number;
};

export interface StockAdjustmentRequest {
  page: number;
  pageSize: number;
  searchTerm?: string | null;
  locationID?: number | null;
  adjustmentDateFrom?: Date | null;
  adjustmentDateTo?: Date | null;
}