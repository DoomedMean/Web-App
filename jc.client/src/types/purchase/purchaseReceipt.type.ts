  export interface PurchaseReceipt {
  purchaseReceiptID?: number;
  purchaseReceiptNo?: string;
  purchaseOrderID: number;
  purchaseOrderNo: string;
  locationID: number;
  locationCode: string;
  locationName: string;
  supplierID: number;
  supplierCode: string;
  supplierName: string;
  deliveryOrderNo?: string;
  receiptDate: string;
  totalAmount: number;
  status: string;
  details?: PurchaseReceiptDetail[];
}

export interface PurchaseReceiptDetail {
  purchaseReceiptDetailID?: number;
  purchaseReceiptID?: number;
  productID: number;
  productCode: string;
  productName: string;
  uomReceiptID: number;
  uomReceiptCode: string;
  uomReceiptName: string;
  qtyReceipt: number;
  qtyRejected: number;
  qtyReturned: number;
  pricePerUom: number;
  totalPrice: number;
}

export interface PurchaseReceiptForm {
  purchaseReceiptID?: number;
  purchaseReceiptNo?: string;
  purchaseOrderID: number,
  supplierID: number,
  locationID: number,
  receiptDate: string,
  deliveryOrderNo: string,
  status: string,
  details: PurchaseReceiptDetailForm[];
};

export interface PurchaseReceiptDetailForm {
  productID: number;
  uomReceiptID: number;
  qtyReceipt: number;
  qtyRejected: number;
  pricePerUom: number;
};

export interface PurchaseReceiptRequest {
  page: number;
  pageSize: number;
  searchTerm?: string | null;
  supplierID?: number | null;
  status?: string | null;
  receiptDateFrom?: Date | null;
  receiptDateTo?: Date | null;
}