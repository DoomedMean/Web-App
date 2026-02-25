import type { Supplier, Reason, Location } from '../master/index';

export interface PurchaseReturn {
  purchaseReturnID?: number;
  purchaseReturnNo: string;
  purchaseReceiptID: number;
  locationID: number;
  locationCode?: string;
  locationName?: string;
  purchaseID?: number;
  supplierID: number;
  supplierCode?: string;
  supplierName?: string;
  returnDate: string;
  totalAmount: number;
  status: string;
  reasonID: number;
  description?: string;
  location?: Location;
  supplier?: Supplier;
  reason?: Reason;
  details?: PurchaseReturnDetail[];
}

export interface PurchaseReturnDetail {
  purchaseReturnDetailID?: number;
  purchaseReturnID?: number;
  productID: number;
  productCode?: string;
  productName?: string;
  uomReturnID: number;
  uomReturnCode?: string;
  uomReturnName?: string;
  qtyReturn: number;
  pricePerUom: number;
  totalPrice: number;
}

export interface PurchaseReturnForm {
  purchaseReturnID?: number;
  purchaseReturnNo?: string;
  purchaseReceiptID: number,
  supplierID: number,
  locationID: number,
  returnDate: string,
  status: string,
  details: PurchaseReturnDetailForm[];
};

export interface PurchaseReturnDetailForm {
  productID: number;
  uomReturnID: number;
  qtyReturn: number;
  pricePerUom: number;
};

export interface PurchaseReturnRequest {
  page: number;
  pageSize: number;
  searchTerm?: string | null;
  supplierID?: number | null;
  status?: string | null;
  returnDateFrom?: Date | null;
  returnDateTo?: Date | null;
}