import api from '../api';
import type { PurchaseReturn, PurchaseReturnForm, PurchaseReturnRequest } from '../../types/purchase/index';
import type { PagedResult } from '../../types';

// Purchase Return API
export const purchaseReturnAPI = {
  getAll: async (): Promise<PurchaseReturn[]> => {
    const response = await api.get<PurchaseReturn[]>('/api/PurchaseReturn');
    return response.data;
  },

  getPage: async (request: PurchaseReturnRequest): Promise<PagedResult<PurchaseReturn>> => {
      const response = await api.get<PagedResult<PurchaseReturn>>("/api/PurchaseReturn", {
        params: request,
      });
    return response.data;
  },
  
  getById: async (id: number): Promise<PurchaseReturn> => {
    const response = await api.get<PurchaseReturn>(`/api/PurchaseReturn/${id}`);
    return response.data;
  },
  
  create: async (purchaseReturn: Partial<PurchaseReturnForm>): Promise<PurchaseReturnForm> => {
    const response = await api.post<PurchaseReturnForm>('/api/PurchaseReturn', purchaseReturn);
    return response.data;
  },
  
  update: async (id: number, purchaseReturn: Partial<PurchaseReturnForm>): Promise<PurchaseReturnForm> => {
    const response = await api.put<PurchaseReturnForm>(`/api/PurchaseReturn/${id}`, purchaseReturn);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/PurchaseReturn/${id}`);
  },

  void: async (id: number, voidForm: {reasonID: number; description?: string }): Promise<void> => {
    await api.post(`/api/PurchaseReturn/${id}/void`, voidForm);
  }
};