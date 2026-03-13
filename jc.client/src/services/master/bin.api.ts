import api from '../api';
import type { Bin, BinRequest } from '../../types/master/index';
import type { PagedResult } from '../../types';

export const binAPI = {
  getAll: async (isMasterPage: boolean = false): Promise<Bin[]> => {
    const response = await api.get<Bin[]>('/api/master/Bin', {
      params: { isMasterPage },
    });
    return response.data;
  },
  
  getById: async (id: number): Promise<Bin> => {
    const response = await api.get<Bin>(`/api/master/Bin/${id}`);
    return response.data;
  },
  
  create: async (bin: Partial<Bin>): Promise<Bin> => {
    const response = await api.post<Bin>('/api/master/Bin', bin);
    return response.data;
  },
  
  update: async (id: number, bin: Partial<Bin>): Promise<Bin> => {
    const response = await api.put<Bin>(`/api/master/Bin/${id}`, bin);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/master/Bin/${id}`);
  },

  toggleStatus: async (id: number): Promise<Bin> => {
    const response = await api.patch<Bin>(`/api/master/Bin/${id}/status`);
    return response.data;
  },

  getPage: async (request: BinRequest): Promise<PagedResult<Bin>> => {
      const response = await api.get<PagedResult<Bin>>("/api/master/Bin", {
        params: request,
      });
    return response.data;
  },
};