export interface SalesDelivered {
  salesDeliveryID?: number;
  salesDeliveryNo?: string;
  salesOrderID?: number;
  salesOrderNo?: number;
  deliveryDate: string;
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
  salesDeliveryID?: number;
  productID: number;
  productCode: string;
  productName: string;
  uomID: number;
  uomCode: string;
  uomName: string;
  conversionFactor: number;
  qtyDelivered: number;
  pricePerUom: number;
  qtyReturned: number;
}

export interface SalesDeliveredForm {
  salesDeliveryID?: number,
  salesDeliveryNo?: string,
  salesOrderID?: number,
  deliveryDate: string,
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