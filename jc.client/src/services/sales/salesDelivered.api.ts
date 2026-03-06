import api from '../api';
import type { SalesDelivered, SalesDeliveredForm, SalesDeliveredRequest } from '../../types/sales/index';
import type { PagedResult } from '../../types';

// Sales Delivery API
export const salesDeliveredAPI = {
  getAll: async (): Promise<SalesDelivered[]> => {
    const response = await api.get<SalesDelivered[]>('/api/SalesDelivery');
    return response.data;
  },
  
  getById: async (id: number): Promise<SalesDelivered> => {
    const response = await api.get<SalesDelivered>(`/api/SalesDelivery/${id}`);
    return response.data;
  },

  getPage: async (request: SalesDeliveredRequest): Promise<PagedResult<SalesDelivered>> => {
      const response = await api.get<PagedResult<SalesDelivered>>("/api/SalesDelivery", {
        params: request,
      });
    return response.data;
  },
  
  create: async (salesDelivered: Partial<SalesDeliveredForm>): Promise<SalesDeliveredForm> => {
    const response = await api.post<SalesDeliveredForm>('/api/SalesDelivery', salesDelivered);
    return response.data;
  },
  
  update: async (id: number, salesDelivered: Partial<SalesDeliveredForm>): Promise<SalesDeliveredForm> => {
    const response = await api.put<SalesDeliveredForm>(`/api/SalesDelivery/${id}`, salesDelivered);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/SalesDelivery/${id}`);
  },

  getAvailablesSDs: async (): Promise<SalesDelivered[]> => {
    const response = await api.get<SalesDelivered[]>('/api/SalesDelivery/available-sds');
    return response.data;
  },

  void: async (id: number, voidForm: { reasonID: number; description?: string }): Promise<void> => {
    await api.post(`/api/SalesDelivery/${id}/void`, voidForm);
  }
};