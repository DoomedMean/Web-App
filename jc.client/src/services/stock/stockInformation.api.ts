import { api } from '../api';
import type { StockInformation, StockInformationRequest } from '../../types/stock/index';
import type { PagedResult } from '../../types';

// Stock Information API
export const stockInformationAPI = {
  getAll: async (): Promise<StockInformation[]> => {
    const response = await api.get<StockInformation[]>('/api/StockInformation/all-list');
    return response.data;
  },

  getPage: async (request: StockInformationRequest): Promise<PagedResult<StockInformation>> => {
      const response = await api.get<PagedResult<StockInformation>>("/api/StockInformation", {
        params: request,
      });
    return response.data;
  },
};