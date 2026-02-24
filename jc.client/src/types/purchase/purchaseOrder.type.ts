import type { Supplier, PurchaseOrderType } from '../master/index';

export interface PurchaseOrderDetail {
  purchaseOrderDetailID?: number;
  purchaseOrderID?: number;
  productID: number;
  productName?: string;
  uomOrderID: number;
  uomOrderName?: string;
  qtyOrdered: number;
  pricePerOrder: number;
  qtyReceipt?: number;
  subTotal?: number;
}

export interface PurchaseOrder {
  purchaseOrderID?: number;
  purchaseOrderNo: string;
  supplierID: number;
  supplierCode: string;
  supplierName?: string;
  uomID: number;
  uomCode: string;
  uomName?: string;
  purchaseOrderTypeID: number;
  purchaseOrderTypeName?: string;
  orderDate: string;
  totalAmount: number;
  status: string;
  supplier?: Supplier;
  purchaseOrderType?: PurchaseOrderType;
  details?: PurchaseOrderDetail[];
}


export interface PurchaseOrderRequest {
  page: number;
  pageSize: number;
  searchTerm?: string | null;
  poTypeID?: number | null;
  supplierID?: number | null;
  status?: string | null;
  orderDateFrom?: Date | null;
  orderDateTo?: Date | null;
}

export interface CreatePurchaseOrderDetailDto {
  productID: number;
  qtyOrderedBase: number;
  pricePerUnit: number;
}

export interface UpdatePurchaseOrderDto {
  supplierID: number;
  purchaseOrderTypeID: number;
  orderDate: string;
  status: string;
  details: UpdatePurchaseOrderDetailDto[];
}

export interface UpdatePurchaseOrderDetailDto {
  purchaseOrderDetailID?: number;
  productID: number;
  qtyOrderedBase: number;
  pricePerUnit: number;
}

export type PurchaseOrderDetailForm = {
  itemId: number;
  itemName: string;
  qty: number;
  price: number;
};

export type PurchaseOrderFormModel = {
  supplierId: number;
  orderDate: string;
  details: PurchaseOrderDetailForm[];
};