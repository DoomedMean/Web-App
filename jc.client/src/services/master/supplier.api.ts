import api from '../api';
import type { Supplier } from '../../types/master/index';

export const supplierAPI = {
  getAll: async (isMasterPage: boolean = false): Promise<Supplier[]> => {
    const response = await api.get<Supplier[]>('/api/master/Supplier', {
      params: { isMasterPage },
    });
    return response.data;
  },
  
  getById: async (id: number): Promise<Supplier> => {
    const response = await api.get<Supplier>(`/api/master/Supplier/${id}`);
    return response.data;
  },
  
  create: async (supplier: Partial<Supplier>): Promise<Supplier> => {
    const response = await api.post<Supplier>('/api/master/Supplier', supplier);
    return response.data;
  },
  
  update: async (id: number, supplier: Partial<Supplier>): Promise<Supplier> => {
    const response = await api.put<Supplier>(`/api/master/Supplier/${id}`, supplier);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/master/Supplier/${id}`);
  },

  toggleStatus: async (id: number): Promise<Supplier> => {
    const response = await api.patch<Supplier>(`/api/master/Supplier/${id}/status`);
    return response.data;
  },
};