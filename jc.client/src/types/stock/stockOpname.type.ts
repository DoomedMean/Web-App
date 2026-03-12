  export interface StockOpname {
  stockOpnameID?: number;
  stockOpnameNo?: string;
  locationID: number;
  locationCode: string;
  locationName: string;
  description?: string;
  createdAt?: Date;
  status?: string;
  details?: StockOpnameDetail[];
}

export interface StockOpnameDetail {
  stockOpnameDetailID?: number;
  stockOpnameID?: number;
  productID: number;
  productCode: string;
  productName: string;
  qtyBase: number;
}

export interface StockOpnameForm {
  stockOpnameID?: number;
  stockOpnameNo?: string;
  locationID: number,
  description?: string,
  details: StockOpnameDetailForm[];
};

export interface StockOpnameDetailForm {
  productID: number;
  qtyBase: number;
};

export interface StockOpnameRequest {
  page: number;
  pageSize: number;
  searchTerm?: string | null;
  locationID?: number | null;
  dateFrom?: Date | null;
  dateTo?: Date | null;
}