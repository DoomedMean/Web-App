  export interface StockPlacement {
  binID: number;
  binCode: string;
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