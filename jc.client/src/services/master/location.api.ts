import api from '../api';
import type { Location } from '../../types/master/index';

export const locationAPI = {
  getAll: async (isMasterPage: boolean = false): Promise<Location[]> => {
    const response = await api.get<Location[]>('/api/master/Location', {
      params: { isMasterPage },
    });
    return response.data;
  },
  
  getById: async (id: number): Promise<Location> => {
    const response = await api.get<Location>(`/api/master/Location/${id}`);
    return response.data;
  },
  
  create: async (location: Partial<Location>): Promise<Location> => {
    const response = await api.post<Location>('/api/master/Location', location);
    return response.data;
  },
  
  update: async (id: number, location: Partial<Location>): Promise<Location> => {
    const response = await api.put<Location>(`/api/master/Location/${id}`, location);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/master/Location/${id}`);
  },

  toggleStatus: async (id: number): Promise<Location> => {
    const response = await api.patch<Location>(`/api/master/Location/${id}/status`);
    return response.data;
  },
};