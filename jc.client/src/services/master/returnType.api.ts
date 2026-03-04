import api from '../api';
import type { ReturnType } from '../../types/master/index';

export const returnTypeAPI = {
  getAll: async (isMasterPage: boolean = false): Promise<ReturnType[]> => {
    const response = await api.get<ReturnType[]>('/api/master/ReturnType', {
      params: { isMasterPage },
    });
    return response.data;
  },
  
  getById: async (id: number): Promise<ReturnType> => {
    const response = await api.get<ReturnType>(`/api/master/ReturnType/${id}`);
    return response.data;
  },
  
  create: async (returnType: Partial<ReturnType>): Promise<ReturnType> => {
    const response = await api.post<ReturnType>('/api/master/ReturnType', returnType);
    return response.data;
  },
  
  update: async (id: number, returnType: Partial<ReturnType>): Promise<ReturnType> => {
    const response = await api.put<ReturnType>(`/api/master/ReturnType/${id}`, returnType);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/master/ReturnType/${id}`);
  },

  toggleStatus: async (id: number): Promise<ReturnType> => {
    const response = await api.patch<ReturnType>(`/api/master/ReturnType/${id}/status`);
    return response.data;
  },
};