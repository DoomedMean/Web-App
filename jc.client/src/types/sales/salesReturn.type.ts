export interface SalesReturn {
  salesReturnID?: number;
  salesReturnNo: string;
  salesDeliveredID?: number;
  salesDeliveredNo?: string;
  customerID: number;
  customerCode?: string;
  customerName?: string;
  locationID: number;
  locationCode?: string;
  locationName?: string;
  returnDate: string,
  totalAmount: number;
  status: string,
  details: SalesReturnDetail[];
  taxAmount: number;
  taxAmountInPercent: number;
  description?: string | null;
  shippingCost?: number;
  otherCost?: number;
}

export interface SalesReturnDetail {
  salesReturnDetailID?: number;
  salesReturnID?: number;
  productID: number;
  uomReturnID: number;
  uomReturnCode?: string;
  uomReturnName?: string;
  returnTypeID: number;
  returnTypeCode?: string;
  returnTypeName?: string;
  reasonID?: number;
  reasonCode?: string;
  reasonName?: string;
  qtyReturn: number;
  pricePerUom: number;
}

export interface SalesReturnForm {
  salesReturnID?: number;
  salesReturnNo?: string;
  salesDeliveredID?: number;
  customerID: number;
  locationID: number;
  returnDate: string;
  status: string;
  details: SalesReturnDetailForm[];
  taxAmount: number;
  taxAmountInPercent: number;
  description?: string | null;
  shippingCost?: number;
  otherCost?: number;
};

export interface SalesReturnDetailForm {
  productID: number;
  uomReturnID: number;
  qtyReturn: number;
  pricePerUom: number;
  returnTypeID: number;
  reasonID?: number;
};

export interface SalesReturnRequest {
  page: number;
  pageSize: number;
  searchTerm?: string | null;
  customerID?: number | null;
  status?: string | null;
  returnDateFrom?: Date | null;
  returnDateTo?: Date | null;
}