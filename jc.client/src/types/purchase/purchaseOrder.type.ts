import type { Product, Supplier, PurchaseOrderType } from '../master/index';

export interface PurchaseOrderDetail {
  purchaseOrderDetailID?: number;
  purchaseOrderID?: number;
  productID: number;
  productName?: string;
  qtyOrderBase: number;
  pricePerUnit: number;
  subTotal?: number;
  product?: Product;
}

export interface PurchaseOrder {
  purchaseOrderID?: number;
  purchaseOrderNo: string;
  supplierID: number;
  supplierName?: string;
  purchaseOrderTypeID: number;
  purchaseOrderTypeName?: string;
  orderDate: string;
  totalAmount: number;
  status: string;
  supplier?: Supplier;
  purchaseOrderType?: PurchaseOrderType;
  details?: PurchaseOrderDetail[];
}

export interface CreatePurchaseOrderDto {
  supplierID: number;
  purchaseOrderTypeID: number;
  orderDate: string;
  status?: string;
  details: CreatePurchaseOrderDetailDto[];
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