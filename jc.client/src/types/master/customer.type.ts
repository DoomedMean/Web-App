export interface Customer {
  customerID: number;
  customerCode: string;
  customerName: string;
  email?: string;
  address?: string;
  phoneNumber?: string;
  description?: string;
  isActive: boolean;
}