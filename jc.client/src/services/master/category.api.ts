import api from '../api';
import type { Category } from '../../types/master/index';

export const categoryAPI = {
  getAll: async (): Promise<Category[]> => {
    const response = await api.get<Category[]>('/api/master/Category');
    return response.data;
  },
  
  getById: async (id: number): Promise<Category> => {
    const response = await api.get<Category>(`/api/master/Category/${id}`);
    return response.data;
  },
  
  create: async (category: Partial<Category>): Promise<Category> => {
    const response = await api.post<Category>('/api/master/Category', category);
    return response.data;
  },
  
  update: async (id: number, category: Partial<Category>): Promise<Category> => {
    const response = await api.put<Category>(`/api/master/Category/${id}`, category);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/master/Category/${id}`);
  },
};