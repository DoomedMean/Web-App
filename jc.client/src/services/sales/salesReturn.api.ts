import api from '../api';
import type { SalesReturn, SalesReturnRequest } from '../../types/sales/index';
import type { PagedResult } from '../../types';

// Sales Return API
export const salesReturnAPI = {
  getAll: async (): Promise<SalesReturn[]> => {
    const response = await api.get<SalesReturn[]>('/api/SalesReturn');
    return response.data;
  },
  
  getById: async (id: number): Promise<SalesReturn> => {
    const response = await api.get<SalesReturn>(`/api/SalesReturn/${id}`);
    return response.data;
  },

  getPage: async (request: SalesReturnRequest): Promise<PagedResult<SalesReturn>> => {
      const response = await api.get<PagedResult<SalesReturn>>("/api/SalesReturn", {
        params: request,
      });
    return response.data;
  },
  
  create: async (salesReturn: Partial<SalesReturn>): Promise<SalesReturn> => {
    const response = await api.post<SalesReturn>('/api/SalesReturn', salesReturn);
    return response.data;
  },
  
  update: async (id: number, salesReturn: Partial<SalesReturn>): Promise<SalesReturn> => {
    const response = await api.put<SalesReturn>(`/api/SalesReturn/${id}`, salesReturn);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/SalesReturn/${id}`);
  },

  void: async (id: number, voidForm: { reasonID: number; description?: string }): Promise<void> => {
    await api.post(`/api/SalesReturn/${id}/void`, voidForm);
  }
};