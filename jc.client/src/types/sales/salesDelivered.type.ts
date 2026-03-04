export interface SalesDelivered {
  salesDeliveredID?: number;
  salesDeliveredNo?: string;
  salesOrderID?: number;
  salesOrderNo?: number;
  deliveredDate: string;
  locationID: number;
  locationCode: string;
  locationName: string;
  customerID: number;
  customerCode: string;
  customerName: string;
  totalAmount: number;
  invoiceCustomerNo?: string;
  status: string;
  details?: SalesDeliveredDetail[];
}

export interface SalesDeliveredDetail {
  salesDeliveredDetailID?: number;
  salesDeliveredID?: number;
  productID: number;
  productCode: string;
  productName: string;
  uomID: number;
  uomCode: string;
  uomName: string;
  conversionFactor: number;
  qty: number;
  pricePerUom: number;
}

export interface SalesDeliveredForm {
  salesDeliveredID?: number,
  salesDeliveredNo?: string,
  salesOrderID?: number,
  deliveredDate: string,
  locationID: number,
  customerID: number,
  invoiceCustomerNo?: string,
  status: string,
  details: SalesDeliveredDetailForm[];
};

export interface SalesDeliveredDetailForm {
  productID: number;
  uomID: number;
  qty: number;
  pricePerUom: number;
};

export interface SalesDeliveredRequest {
  page: number;
  pageSize: number;
  searchTerm?: string | null;
  locationID?: number | null;
  customerID?: number | null;
  status?: string | null;
  deliveryDateFrom?: Date | null;
  deliveryDateTo?: Date | null;
}