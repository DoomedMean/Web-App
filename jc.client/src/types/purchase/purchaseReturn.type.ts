import type { Product, Supplier, Reason, Location } from '../master/index';

export interface PurchaseReturnDetail {
  purchaseReturnDetailID?: number;
  purchaseReturnID?: number;
  productID: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  product?: Product;
}

export interface PurchaseReturn {
  purchaseReturnID?: number;
  purchaseReturnNo: string;
  locationID: number;
  purchaseID?: number;
  supplierID: number;
  status: string;
  reasonID: number;
  description?: string;
  location?: Location;
  supplier?: Supplier;
  reason?: Reason;
  purchaseReturnDetails?: PurchaseReturnDetail[];
}