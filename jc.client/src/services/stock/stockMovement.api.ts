import { api } from '../api';
import type { StockMovement, StockMovementRequest } from '../../types/stock/index';
import type { PagedResult } from '../../types';

// Stock Movement API
export const stockMovementAPI = {
  getAll: async (): Promise<StockMovement[]> => {
    const response = await api.get<StockMovement[]>('/api/StockMovement/all-list');
    return response.data;
  },

  getPage: async (request: StockMovementRequest): Promise<PagedResult<StockMovement>> => {
      const response = await api.get<PagedResult<StockMovement>>("/api/StockMovement", {
        params: request,
      });
    return response.data;
  },
};