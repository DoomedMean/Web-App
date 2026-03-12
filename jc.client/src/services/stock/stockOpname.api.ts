import { api } from '../api';
import type { StockOpname, StockOpnameForm, StockOpnameRequest } from '../../types/stock/index';
import type { PagedResult } from '../../types';

// Stock Opname API
export const stockOpnameAPI = {
  getAll: async (): Promise<StockOpname[]> => {
    const response = await api.get<StockOpname[]>('/api/StockOpname/all-list');
    return response.data;
  },

  getPage: async (request: StockOpnameRequest): Promise<PagedResult<StockOpname>> => {
      const response = await api.get<PagedResult<StockOpname>>("/api/StockOpname", {
        params: request,
      });
    return response.data;
  },
  
  getById: async (id: number): Promise<StockOpname> => {
    const response = await api.get<StockOpname>(`/api/StockOpname/${id}`);
    return response.data;
  },
  
  create: async (stockOpname: Partial<StockOpnameForm>): Promise<StockOpnameForm> => {
    const response = await api.post<StockOpnameForm>('/api/StockOpname', stockOpname);
    return response.data;
  },
  
  update: async (id: number, stockOpname: Partial<StockOpnameForm>): Promise<StockOpnameForm> => {
    const response = await api.put<StockOpnameForm>(`/api/StockOpname/${id}`, stockOpname);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/StockOpname/${id}`);
  },
};