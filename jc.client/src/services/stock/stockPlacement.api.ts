import { api } from '../api';
import type { StockPlacement, StockPlacementRequest } from '../../types/stock/index';
import type { PagedResult } from '../../types';

// Stock Placement API
export const stockPlacementAPI = {
  getAll: async (): Promise<StockPlacement[]> => {
    const response = await api.get<StockPlacement[]>('/api/StockPlacement/all-list');
    return response.data;
  },

  getPage: async (request: StockPlacementRequest): Promise<PagedResult<StockPlacement>> => {
      const response = await api.get<PagedResult<StockPlacement>>("/api/StockPlacement", {
        params: request,
      });
    return response.data;
  },
};