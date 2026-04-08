import api from '../api';
import type { StoreCustomerOrder, CreateAdminOrderDto } from '../../types/ecommerce';

export const storeCustomerOrderAPI = {
  getAll: async (): Promise<StoreCustomerOrder[]> => {
    const response = await api.get<StoreCustomerOrder[]>('/api/store/CustomerOrder');
    return response.data;
  },

  getById: async (id: number): Promise<StoreCustomerOrder> => {
    const response = await api.get<StoreCustomerOrder>(`/api/store/CustomerOrder/${id}`);
    return response.data;
  },

  getByCustomer: async (customerAccountId: string): Promise<StoreCustomerOrder[]> => {
    const response = await api.get<StoreCustomerOrder[]>(`/api/store/CustomerOrder/${customerAccountId}/history-order`);
    return response.data;
  },

  createAdminOrder: async (dto: CreateAdminOrderDto): Promise<StoreCustomerOrder> => {
    const response = await api.post<StoreCustomerOrder>('/api/store/CustomerOrder/admin-create', dto);
    return response.data;
  },

  updateStatus: async (storeCustomerAccountID: string, transactionNo: string, status: string): Promise<void> => {
    await api.put('/api/store/CustomerOrder/update-order', null, {
      params: { StoreCustomerAccountID: storeCustomerAccountID, TransactionNo: transactionNo, Status: status },
    });
    },
  };
