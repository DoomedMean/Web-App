import api from '../api';
import type { Reason } from '../../types/master/index';

export const reasonAPI = {
  getAll: async (isMasterPage: boolean = false): Promise<Reason[]> => {
    const response = await api.get<Reason[]>('/api/master/Reason', {
      params: { isMasterPage },
    });
    return response.data;
  },
  
  getById: async (id: number): Promise<Reason> => {
    const response = await api.get<Reason>(`/api/master/Reason/${id}`);
    return response.data;
  },
  
  create: async (reason: Partial<Reason>): Promise<Reason> => {
    const response = await api.post<Reason>('/api/master/Reason', reason);
    return response.data;
  },
  
  update: async (id: number, reason: Partial<Reason>): Promise<Reason> => {
    const response = await api.put<Reason>(`/api/master/Reason/${id}`, reason);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/master/Reason/${id}`);
  },

  toggleStatus: async (id: number): Promise<Reason> => {
    const response = await api.patch<Reason>(`/api/master/Reason/${id}/status`);
    return response.data;
  },
};