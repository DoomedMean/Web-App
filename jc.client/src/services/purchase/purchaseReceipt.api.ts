import { api } from '../api';
import type { PurchaseReceipt } from '../../types/purchase/index';

// Purchase Receipt API
export const purchaseReceiptAPI = {
  getAll: async (): Promise<PurchaseReceipt[]> => {
    const response = await api.get<PurchaseReceipt[]>('/api/PurchaseReceipt');
    return response.data;
  },
  
  getById: async (id: number): Promise<PurchaseReceipt> => {
    const response = await api.get<PurchaseReceipt>(`/api/PurchaseReceipt/${id}`);
    return response.data;
  },
  
  create: async (purchaseReceipt: Partial<PurchaseReceipt>): Promise<PurchaseReceipt> => {
    const response = await api.post<PurchaseReceipt>('/api/PurchaseReceipt', purchaseReceipt);
    return response.data;
  },
  
  update: async (id: number, purchaseReceipt: Partial<PurchaseReceipt>): Promise<PurchaseReceipt> => {
    const response = await api.put<PurchaseReceipt>(`/api/PurchaseReceipt/${id}`, purchaseReceipt);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/PurchaseReceipt/${id}`);
  },
};