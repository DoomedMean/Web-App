import api from '../api';
import type { Reason } from '../../types/master/index';

export const reasonAPI = {
  getAll: async (): Promise<Reason[]> => {
    const response = await api.get<Reason[]>('/api/master/Reason');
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
};