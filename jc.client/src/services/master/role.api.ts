import api from '../api';
import type { Role } from '../../types/master/index';

export const roleAPI = {
  getAll: async (isMasterPage: boolean = false): Promise<Role[]> => {
    const response = await api.get<Role[]>('/api/master/Role', {
      params: { isMasterPage },
    });
    return response.data;
  },
  
  getById: async (id: number): Promise<Role> => {
    const response = await api.get<Role>(`/api/master/Role/${id}`);
    return response.data;
  },
  
  create: async (role: Partial<Role>): Promise<Role> => {
    const response = await api.post<Role>('/api/master/Role', role);
    return response.data;
  },
  
  update: async (id: number, role: Partial<Role>): Promise<Role> => {
    const response = await api.put<Role>(`/api/master/Role/${id}`, role);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/master/Role/${id}`);
  },

  toggleStatus: async (id: number): Promise<Role> => {
    const response = await api.patch<Role>(`/api/master/Role/${id}/status`);
    return response.data;
  },
};