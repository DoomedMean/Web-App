import api from '../api';
import type { ItemCondition } from '../../types/master/index';

export const itemConditionAPI = {
  getAll: async (isMasterPage: boolean = false): Promise<ItemCondition[]> => {
    const response = await api.get<ItemCondition[]>('/api/master/ItemCondition', {
      params: { isMasterPage },
    });
    return response.data;
  },
  
  getById: async (id: number): Promise<ItemCondition> => {
    const response = await api.get<ItemCondition>(`/api/master/ItemCondition/${id}`);
    return response.data;
  },
  
  create: async (itemCondition: Partial<ItemCondition>): Promise<ItemCondition> => {
    const response = await api.post<ItemCondition>('/api/master/ItemCondition', itemCondition);
    return response.data;
  },
  
  update: async (id: number, itemCondition: Partial<ItemCondition>): Promise<ItemCondition> => {
    const response = await api.put<ItemCondition>(`/api/master/ItemCondition/${id}`, itemCondition);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/master/ItemCondition/${id}`);
  },

  toggleStatus: async (id: number): Promise<ItemCondition> => {
    const response = await api.patch<ItemCondition>(`/api/master/ItemCondition/${id}/status`);
    return response.data;
  },
};