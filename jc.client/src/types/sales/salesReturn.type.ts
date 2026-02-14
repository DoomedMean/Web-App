import type { Product, Supplier, Reason } from '../master/index';

export interface SalesReturnDetail {
  salesReturnDetailID?: number;
  salesReturnID?: number;
  productID: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  product?: Product;
}

export interface SalesReturn {
  salesReturnID?: number;
  salesReturnNo: string;
  locationID: number;
  salesDeliveredID?: number;
  supplierID: number;
  status: string;
  reasonID: number;
  description?: string;
  location?: Location;
  supplier?: Supplier;
  reason?: Reason;
  salesReturnDetails?: SalesReturnDetail[];
}