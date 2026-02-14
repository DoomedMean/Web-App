import api from '../api';
import type { SalesDelivered } from '../../types/sales/index';

// Sales Delivery API
export const salesDeliveredAPI = {
  getAll: async (): Promise<SalesDelivered[]> => {
    const response = await api.get<SalesDelivered[]>('/api/SalesDelivered');
    return response.data;
  },
  
  getById: async (id: number): Promise<SalesDelivered> => {
    const response = await api.get<SalesDelivered>(`/api/SalesDelivered/${id}`);
    return response.data;
  },
  
  create: async (salesDelivered: Partial<SalesDelivered>): Promise<SalesDelivered> => {
    const response = await api.post<SalesDelivered>('/api/SalesDelivered', salesDelivered);
    return response.data;
  },
  
  update: async (id: number, salesDelivered: Partial<SalesDelivered>): Promise<SalesDelivered> => {
    const response = await api.put<SalesDelivered>(`/api/SalesDelivered/${id}`, salesDelivered);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/SalesDelivered/${id}`);
  },
};