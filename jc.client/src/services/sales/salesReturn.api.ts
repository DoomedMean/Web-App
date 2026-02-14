import api from '../api';
import type { SalesReturn } from '../../types/sales/index';

// Sales Return API
export const salesReturnAPI = {
  getAll: async (): Promise<SalesReturn[]> => {
    const response = await api.get<SalesReturn[]>('/api/SalesReturn');
    return response.data;
  },
  
  getById: async (id: number): Promise<SalesReturn> => {
    const response = await api.get<SalesReturn>(`/api/SalesReturn/${id}`);
    return response.data;
  },
  
  create: async (salesReturn: Partial<SalesReturn>): Promise<SalesReturn> => {
    const response = await api.post<SalesReturn>('/api/SalesReturn', salesReturn);
    return response.data;
  },
  
  update: async (id: number, salesReturn: Partial<SalesReturn>): Promise<SalesReturn> => {
    const response = await api.put<SalesReturn>(`/api/SalesReturn/${id}`, salesReturn);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/SalesReturn/${id}`);
  },
};