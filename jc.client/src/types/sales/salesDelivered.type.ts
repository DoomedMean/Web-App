import type { Product, Supplier } from '../master/index';

export interface SalesDeliveredDetail {
  salesDeliveredDetailID?: number;
  salesDeliveredID?: number;
  productID: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  product?: Product;
}

export interface SalesDelivered {
  salesDeliveredID?: number;
  salesDeliveredNo: string;
  salesOrderID?: number;
  locationID: number;
  supplierID: number;
  supplierInvoiceNo?: string;
  totalAmount: number;
  status: string;
  supplier?: Supplier;
  location?: Location;
  salesDeliveredDetails?: SalesDeliveredDetail[];
}