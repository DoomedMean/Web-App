  export interface StockInformation {
  locationID: number;
  locationCode: string;
  locationName: string;
  productID: number;
  productCode: string;
  productName: string;
  stock: number;
}

export interface StockInformationRequest {
  page: number;
  pageSize: number;
  searchTerm?: string | null;
  locationID?: number | null;
}