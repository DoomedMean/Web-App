import api from '../api';
import type { Category } from '../../types/master/index';

export const categoryAPI = {
  getAll: async (isMasterPage: boolean = false): Promise<Category[]> => {
    const response = await api.get<Category[]>('/api/master/Category', {
      params: { isMasterPage },
    });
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

  toggleStatus: async (id: number): Promise<Category> => {
    const response = await api.patch<Category>(`/api/master/Category/${id}/status`);
    return response.data;
  },
};