import { api } from '../api';
import type { 
  StockPlacement, 
  StockPlacementRequest,
  CreateStockPlacement,
  UpdateStockPlacement,
  StockPlacementResponse,
  StockInfo
} from '../../types/stock/index';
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

  getStockInfo: async (locationID: number, productID: number, binID?: number): Promise<StockInfo> => {
    const response = await api.get<StockInfo>('/api/StockPlacement/stock-info', {
      params: { locationID, productID, binID },
    });
    return response.data;
  },

  create: async (data: CreateStockPlacement): Promise<StockPlacementResponse> => {
    const response = await api.post<StockPlacementResponse>('/api/StockPlacement', data);
    return response.data;
  },

  update: async (data: UpdateStockPlacement): Promise<StockPlacementResponse> => {
    const response = await api.put<StockPlacementResponse>('/api/StockPlacement', data);
    return response.data;
  },
};
