import api from '../api';
import type { Customer } from '../../types/master/index';

export const customerAPI = {
  getAll: async (isMasterPage: boolean = false): Promise<Customer[]> => {
    const response = await api.get<Customer[]>('/api/master/Customer', {
      params: { isMasterPage },
    });
    return response.data;
  },
  
  getById: async (id: number): Promise<Customer> => {
    const response = await api.get<Customer>(`/api/master/Customer/${id}`);
    return response.data;
  },
  
  create: async (customer: Partial<Customer>): Promise<Customer> => {
    const response = await api.post<Customer>('/api/master/Customer', customer);
    return response.data;
  },
  
  update: async (id: number, customer: Partial<Customer>): Promise<Customer> => {
    const response = await api.put<Customer>(`/api/master/Customer/${id}`, customer);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/master/Customer/${id}`);
  },

  toggleStatus: async (id: number): Promise<Customer> => {
    const response = await api.patch<Customer>(`/api/master/Customer/${id}/status`);
    return response.data;
  },
};