import { api } from '../api';
import type { StockAdjustment, StockAdjustmentForm, StockAdjustmentRequest } from '../../types/stock/index';
import type { PagedResult } from '../../types';

// Stock Adjustment API
export const stockAdjustmentAPI = {
  getAll: async (): Promise<StockAdjustment[]> => {
    const response = await api.get<StockAdjustment[]>('/api/StockAdjustment/all-list');
    return response.data;
  },

  getPage: async (request: StockAdjustmentRequest): Promise<PagedResult<StockAdjustment>> => {
      const response = await api.get<PagedResult<StockAdjustment>>("/api/StockAdjustment", {
        params: request,
      });
    return response.data;
  },
  
  getById: async (id: number): Promise<StockAdjustment> => {
    const response = await api.get<StockAdjustment>(`/api/StockAdjustment/${id}`);
    return response.data;
  },
  
  create: async (stockAdjustment: Partial<StockAdjustmentForm>): Promise<StockAdjustmentForm> => {
    const response = await api.post<StockAdjustmentForm>('/api/StockAdjustment', stockAdjustment);
    return response.data;
  },
  
  update: async (id: number, stockAdjustment: Partial<StockAdjustmentForm>): Promise<StockAdjustmentForm> => {
    const response = await api.put<StockAdjustmentForm>(`/api/StockAdjustment/${id}`, stockAdjustment);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/StockAdjustment/${id}`);
  },
};