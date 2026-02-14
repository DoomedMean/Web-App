import type { Product, Supplier } from '../master/index';;

export interface SalesOrderDetail {
  salesOrderDetailID?: number;
  salesOrderID?: number;
  productID: number;
  productName?: string;
  qtyOrderedBase: number;
  pricePerUnit: number;
  subTotal?: number;
  product?: Product;
}

export interface SalesOrder {
  salesOrderID?: number;
  salesOrderNo: string;
  supplierID: number;
  supplierName?: string;
  salesOrderTypeID: number;
  salesOrderTypeName?: string;
  orderDate: string;
  totalAmount: number;
  status: string;
  supplier?: Supplier;
  details?: SalesOrderDetail[];
}

export interface CreateSalesOrderDto {
  supplierID: number;
  salesOrderTypeID: number;
  orderDate: string;
  status?: string;
  details: CreateSalesOrderDetailDto[];
}

export interface CreateSalesOrderDetailDto {
  productID: number;
  qtyOrderedBase: number;
  pricePerUnit: number;
}

export interface UpdateSalesOrderDto {
  supplierID: number;
  salesOrderTypeID: number;
  orderDate: string;
  status: string;
  details: UpdateSalesOrderDetailDto[];
}

export interface UpdateSalesOrderDetailDto {
  salesOrderDetailID?: number;
  productID: number;
  qtyOrderedBase: number;
  pricePerUnit: number;
}