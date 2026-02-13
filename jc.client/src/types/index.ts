export interface User {
  userID: number;
  userName: string;
  password?: string;
  roleID: number;
  roleName?: string; // Added for display purposes
  isActive: boolean;
  role?: Role;
}

export interface Role {
  roleID: number;
  roleName: string;
  description?: string;
  isActive: boolean;
}

export interface Product {
  productID: number;
  productCode: string;
  productName: string;
  purchase_price: number;
  selling_price: number;
  description?: string;
  isActive: boolean;
}

export interface LoginRequest {
  userName: string;
  password: string;
  forceLogin?: boolean;
}

export interface LoginResponse {
  userID: number;
  userName: string;
  roleID: number;
  roleName: string;
  isActive: boolean;
  token: string;
  refreshToken?: string;
  requiresConfirmation?: boolean;
  warningMessage?: string;
  lastActiveSessionAt?: string;
  lastActiveSessionIp?: string;
}

export interface Supplier {
  supplierID: number;
  supplierCode: string;
  supplierName: string;
  description?: string;
  isActive: boolean;
}

export interface Location {
  locationID: number;
  locationCode: string;
  locationName: string;
  description?: string;
  isActive: boolean;
}

export interface Reason {
  reasonID: number;
  reasonCode: string;
  reasonName: string;
  description?: string;
  isActive: boolean;
}

export interface Category {
  categoryID: number;
  categoryCode: string;
  categoryName: string;
  description?: string;
  isActive: boolean;
}

export interface Customer {
  customerID: number;
  customerName: string;
  description?: string;
  isActive: boolean;
}

export interface ItemCondition {
  itemConditionID: number;
  itemConditionCode: string;
  itemConditionName: string;
  description?: string;
  isActive: boolean;
}

export interface TransactionType {
  transactionTypeID: number;
  transactionTypeCode: string;
  transactionTypeName: string;
  description?: string | null;
  affectStock: boolean;
}

export interface PurchaseOrderType {
  purchaseOrderTypeID: number;
  purchaseOrderTypeCode: string;
  purchaseOrderTypeName: string;
  description?: string;
  isActive: boolean;
}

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

export interface LocalStorageUser {
    userID?: string | number;
    username?: string;
    email?: string;
    [key: string]: unknown;
}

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

export interface SalesDeliveredDetail {
  salesDeliveredDetailID?: number;
  salesDeliveredID?: number;
  productID: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  product?: Product;
}

export interface SalesDelivered {
  salesDeliveredID?: number;
  salesDeliveredNo: string;
  salesOrderID?: number;
  locationID: number;
  supplierID: number;
  supplierInvoiceNo?: string;
  totalAmount: number;
  status: string;
  supplier?: Supplier;
  location?: Location;
  salesDeliveredDetails?: SalesDeliveredDetail[];
}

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