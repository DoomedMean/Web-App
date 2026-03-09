import type { Supplier, Location } from '../master/index';

export interface PurchaseReturn {
  purchaseReturnID?: number;
  purchaseReturnNo: string;
  purchaseReceiptID: number;
  purchaseReceiptNo?: string;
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
  description?: string | null;
  location?: Location;
  supplier?: Supplier;
  details?: PurchaseReturnDetail[];
  taxAmount: number;
  taxAmountInPercent: number;
  shippingCost?: number;
  otherCost?: number;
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
  returnTypeID: number;
  returnTypeCode?: string;
  returnTypeName?: string;
  reasonID?: number;
  reasonCode?: string;
  reasonName?: string;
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
  taxAmount: number;
  taxAmountInPercent: number;
  description?: string | null;
  shippingCost?: number;
  otherCost?: number;
};

export interface PurchaseReturnDetailForm {
  productID: number;
  uomReturnID: number;
  qtyReturn: number;
  pricePerUom: number;
  returnTypeID: number;
  reasonID?: number;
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