import type { Product, Supplier, Location } from '../master/index';

export interface PurchaseReceiptDetail {
  purchaseReceiptDetailID?: number;
  purchaseReceiptID?: number;
  productID: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  product?: Product;
}

export interface PurchaseReceipt {
  purchaseReceiptID?: number;
  purchaseReceiptNo: string;
  purchaseOrderID?: number;
  locationID: number;
  supplierID: number;
  supplierInvoiceNo?: string;
  totalAmount: number;
  status: string;
  supplier?: Supplier;
  location?: Location;
  purchaseReceiptDetails?: PurchaseReceiptDetail[];
}