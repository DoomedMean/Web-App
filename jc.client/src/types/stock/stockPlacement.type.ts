  export interface StockPlacement {
  binID: number;
  binName: string;
  locationID: number;
  locationCode: string;
  locationName: string;
  productID: number;
  productCode: string;
  productName: string;
  qtyBase: number;
}

export interface StockPlacementRequest {
  page: number;
  pageSize: number;
  searchTerm?: string | null;
  binID?: number | null;
  locationID?: number | null;
}

export interface CreateStockPlacement {
  binID: number;
  locationID: number;
  productID: number;
  qtyBase: number;
}

export interface UpdateStockPlacement {
  binID: number;
  locationID: number;
  productID: number;
  qtyBase: number;
}

export interface StockPlacementResponse {
  success: boolean;
  message: string;
  data?: StockPlacement;
}

export interface StockInfo {
  locationID: number;
  productID: number;
  totalStock: number;
  stockInBins: number;
  available: number;
  currentBinStock: number;
}
