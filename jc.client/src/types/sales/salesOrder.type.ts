export interface SalesOrder {
  salesOrderID?: number;
  salesOrderNo?: string;
  locationID: number;
  locationName: string;
  locationCode: string;
  customerID: number;
  customerCode: string;
  customerName?: string;
  orderDate: string;
  totalAmount: number;
  status: string;
  details?: SalesOrderDetail[];
}
export interface SalesOrderDetail {
  salesOrderDetailID?: number;
  salesOrderID?: number;
  productID: number;
  productCode: string;
  productName: string;
  uomID: number;
  uomCode: string;
  uomName: string;
  qtyOrder: number;
  qtyDelivered: number;
  pricePerUom: number;
}

export interface SalesOrderForm {
  salesOrderID?: number;
  salesOrderNo?: string;
  customerID: number;
  locationID: number;
  orderDate: string;
  status?: string;
  details: SalesOrderDetailForm[];
}

export interface SalesOrderDetailForm {
  productID: number;
  uomID: number;
  qty: number;
  pricePerUom: number;
}

export interface SalesOrderRequest {
  page: number;
  pageSize: number;
  searchTerm?: string | null;
  customerID?: number | null;
  status?: string | null;
  orderDateFrom?: Date | null;
  orderDateTo?: Date | null;
}