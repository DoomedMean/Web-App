import api from '../api';
import type { UoM } from '../../types/master/index';

export const uomAPI = {
  getAll: async (isMasterPage: boolean = false): Promise<UoM[]> => {
    const response = await api.get<UoM[]>('/api/master/UoM', {
      params: { isMasterPage },
    });
    return response.data;
  },
  
  getById: async (id: number): Promise<UoM> => {
    const response = await api.get<UoM>(`/api/master/UoM/${id}`);
    return response.data;
  },
  
  create: async (uom: Partial<UoM>): Promise<UoM> => {
    const response = await api.post<UoM>('/api/master/UoM', uom);
    return response.data;
  },
  
  update: async (id: number, uom: Partial<UoM>): Promise<UoM> => {
    const response = await api.put<UoM>(`/api/master/UoM/${id}`, uom);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/master/UoM/${id}`);
  },
  
  search: async (searchTerm: string): Promise<UoM[]> => {
    const response = await api.get<UoM[]>(`/api/master/UoM/search?term=${searchTerm}`);
    return response.data;
  },

  toggleStatus: async (id: number): Promise<UoM> => {
    const response = await api.patch<UoM>(`/api/master/UoM/${id}/status`);
    return response.data;
  },

  bulkUpdate: async (file: File): Promise<{ message: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post<{ message: string }>('/api/master/UoM/bulk-update', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};