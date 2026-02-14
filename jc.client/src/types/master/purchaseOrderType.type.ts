export interface PurchaseOrderType {
  purchaseOrderTypeID: number;
  purchaseOrderTypeCode: string;
  purchaseOrderTypeName: string;
  description?: string;
  isActive: boolean;
}