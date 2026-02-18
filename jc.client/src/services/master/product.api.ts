import api from '../api';
import type { CreateProductDto, Product } from '../../types/master/index';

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
  
  create: async (data: CreateProductDto): Promise<Product> => {
    const response = await api.post<Product>('/api/master/Product', data);
    return response.data;
  },
  
  update: async (id: number, data: CreateProductDto): Promise<Product> => {
    const response = await api.put<Product>(`/api/master/Product/${id}`, data);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/master/Product/${id}`);
  },
  
  search: async (searchTerm: string): Promise<Product[]> => {
    const response = await api.get<Product[]>(`/api/master/Product/search?term=${searchTerm}`);
    return response.data;
  },

  toggleStatus: async (id: number): Promise<Product> => {
    const response = await api.patch<Product>(`/api/master/Product/${id}/status`);
    return response.data;
  },

  GetAllListName: async (): Promise<Product[]> => {
    const response = await api.get<Product[]>('/api/master/Product/list', {});
    return response.data;
  },
};