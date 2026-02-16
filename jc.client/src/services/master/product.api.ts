import api from '../api';
import type { Product } from '../../types/master/index';

export const productAPI = {
  getAll: async (isMasterPage: boolean = false): Promise<Product[]> => {
    const response = await api.get<Product[]>('/api/master/Product', {
      params: { isMasterPage },
    });
    return response.data;
  },
  
  getById: async (id: number): Promise<Product> => {
    const response = await api.get<Product>(`/api/master/Product/${id}`);
    return response.data;
  },
  
  create: async (product: Partial<Product>): Promise<Product> => {
    const response = await api.post<Product>('/api/master/Product', product);
    return response.data;
  },
  
  update: async (id: number, product: Partial<Product>): Promise<Product> => {
    const response = await api.put<Product>(`/api/master/Product/${id}`, product);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/master/Product/${id}`);
  },
  
  search: async (searchTerm: string): Promise<Product[]> => {
    const response = await api.get<Product[]>(`/api/master/Product/search?term=${searchTerm}`);
    return response.data;
  },
};