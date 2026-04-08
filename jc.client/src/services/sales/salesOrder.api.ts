import api from '../api';
import type { SalesOrder, SalesOrderRequest } from '../../types/sales/index';
import type { PagedResult } from '../../types';

// Sales Order API
export const salesOrderAPI = {
  getAll: async (): Promise<SalesOrder[]> => {
    const response = await api.get<SalesOrder[]>('/api/SalesOrder/all-list');
    return response.data;
  },
  
  getById: async (id: number): Promise<SalesOrder> => {
    const response = await api.get<SalesOrder>(`/api/SalesOrder/${id}`);
    return response.data;
  },

  getByTransNo: async (customerCode: string, transactionNo: string): Promise<SalesOrder> => {
    const response = await api.get<SalesOrder>(`/api/SalesOrder/${transactionNo}`, {
      params: { customerCode },
    });
    return response.data;
  },

  getPage: async (request: SalesOrderRequest): Promise<PagedResult<SalesOrder>> => {
      const response = await api.get<PagedResult<SalesOrder>>("/api/SalesOrder", {
        params: request,
      });
    return response.data;
  },
  
  create: async (salesOrder: Partial<SalesOrder> | any): Promise<SalesOrder> => {
    const response = await api.post<SalesOrder>('/api/SalesOrder', salesOrder);
    return response.data;
  },
  
  update: async (id: number, salesOrder: Partial<SalesOrder> | any): Promise<SalesOrder> => {
    const response = await api.put<SalesOrder>(`/api/SalesOrder/${id}`, salesOrder);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/SalesOrder/${id}`);
  },

  getAvailablesSOs: async (): Promise<SalesOrder[]> => {
    const response = await api.get<SalesOrder[]>('/api/SalesOrder/available-sos');
    return response.data;
  },

  void: async (id: number, voidForm: { reasonID: number; description?: string }): Promise<void> => {
    await api.post(`/api/SalesOrder/${id}/void`, voidForm);
  },

  updateStatus: async (transactionNo: string, status: string): Promise<void> => {
    await api.patch(`/api/SalesOrder/update-status`, { transactionNo, status });
  },

  updateEcoOrderStatus: async (storeCustomerID: string, transactionNo: string, status: string): Promise<void> => {
    await api.put(`/api/store/CustomerOrder/update-order`, null, {
      params: { StoreCustomerID: storeCustomerID, TransactionNo: transactionNo, Status: status },
    });
  },
};