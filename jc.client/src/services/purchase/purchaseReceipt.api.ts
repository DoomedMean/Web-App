import { api } from '../api';
import type { PurchaseReceipt, PurchaseReceiptForm, PurchaseReceiptRequest } from '../../types/purchase/index';
import type { PagedResult } from '../../types';

// Purchase Receipt API
export const purchaseReceiptAPI = {
  getAll: async (): Promise<PurchaseReceipt[]> => {
    const response = await api.get<PurchaseReceipt[]>('/api/PurchaseReceipt/all-list');
    return response.data;
  },

  getPage: async (request: PurchaseReceiptRequest): Promise<PagedResult<PurchaseReceipt>> => {
      const response = await api.get<PagedResult<PurchaseReceipt>>("/api/PurchaseReceipt", {
        params: request,
      });
    return response.data;
  },
  
  getById: async (id: number): Promise<PurchaseReceipt> => {
    const response = await api.get<PurchaseReceipt>(`/api/PurchaseReceipt/${id}`);
    return response.data;
  },
  
  create: async (purchaseReceipt: Partial<PurchaseReceiptForm>): Promise<PurchaseReceiptForm> => {
    const response = await api.post<PurchaseReceiptForm>('/api/PurchaseReceipt', purchaseReceipt);
    return response.data;
  },
  
  update: async (id: number, purchaseReceipt: Partial<PurchaseReceiptForm>): Promise<PurchaseReceiptForm> => {
    const response = await api.put<PurchaseReceiptForm>(`/api/PurchaseReceipt/${id}`, purchaseReceipt);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/PurchaseReceipt/${id}`);
  },

  getAvailablesGRNs: async (): Promise<PurchaseReceipt[]> => {
    const response = await api.get<PurchaseReceipt[]>('/api/PurchaseReceipt/available-grns');
    return response.data;
  },

  void: async (id: number, voidForm: { reasonID: number; description?: string }): Promise<void> => {
    await api.post(`/api/PurchaseReceipt/${id}/void`, voidForm);
  }
};