export interface StoreCustomerAddress {
  storeCustomerAddressID: number;
  storeCustomerAccountID?: string | null;
  address: string | null;
  isActive: boolean;
}

export interface StoreCustomerAccount {
  storeCustomerAccountID: string;
  storeCustomerAccountName: string;
  sex: boolean;
  birthPlace: string;
  birthDate: string | null;
  email: string;
  phoneNumber: string;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  storeCustomerAddresses?: StoreCustomerAddress[];
}

export interface CreateStoreCustomerDto {
  name: string;
  email: string;
  password: string;
  phoneNumber: string;
  birthPlace: string;
  birthDate: string;
  address: string;
  gender: string;
}

export interface StoreCustomerOrderDetail {
  storeCustomerOrderDetailID?: number;
  productCode: string;
  productName: string;
  uomCode: string;
  uomName: string;
  qty: number;
  pricePerUom: number;
  totalPriceItem: number;
}

export interface StoreCustomerOrder {
  storeCustomerOrderID: number;
  storeCustomerAccountID: string;
  storeCustomerOrderNo: string | null;
  receiverName: string;
  receiverPhoneNumber: string;
  receiverAddress: string;
  paymentMethod: string;
  note: string | null;
  totalDiscount: number;
  totalPrice: number;
  finalPrice: number;
  status: string | null;
  createdAt: string;
  details?: StoreCustomerOrderDetail[];
}

export interface AdminOrderDetailDto {
  productID: number;
  productCode: string;
  productName: string;
  uomID: number;
  uomCode: string;
  uomName: string;
  qty: number;
  pricePerUom: number;
}

export interface CreateAdminOrderDto {
  storeCustomerAccountID: string;
  receiverName: string;
  receiverPhoneNumber: string;
  storeCustomerAddressID: number;
  paymentMethod: string;
  note?: string;
  status: string;
  details: AdminOrderDetailDto[];
}

export interface InsufficientStockItem {
  productCode: string;
  productName: string;
  uomName: string;
  orderQty: number;
  required: number;
  available: number;
  shortage: number;
}
