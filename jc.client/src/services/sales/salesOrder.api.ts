import api from '../api';
import type { SalesOrder } from '../../types/sales/index';

// Sales Order API
export const salesOrderAPI = {
  getAll: async (): Promise<SalesOrder[]> => {
    const response = await api.get<SalesOrder[]>('/api/SalesOrder');
    return response.data;
  },
  
  getById: async (id: number): Promise<SalesOrder> => {
    const response = await api.get<SalesOrder>(`/api/SalesOrder/${id}`);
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
};