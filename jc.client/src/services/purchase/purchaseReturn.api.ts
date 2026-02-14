import api from '../api';
import type { PurchaseReturn } from '../../types/purchase/index';

// Purchase Return API
export const purchaseReturnAPI = {
  getAll: async (): Promise<PurchaseReturn[]> => {
    const response = await api.get<PurchaseReturn[]>('/api/PurchaseReturn');
    return response.data;
  },
  
  getById: async (id: number): Promise<PurchaseReturn> => {
    const response = await api.get<PurchaseReturn>(`/api/PurchaseReturn/${id}`);
    return response.data;
  },
  
  create: async (purchaseReturn: Partial<PurchaseReturn>): Promise<PurchaseReturn> => {
    const response = await api.post<PurchaseReturn>('/api/PurchaseReturn', purchaseReturn);
    return response.data;
  },
  
  update: async (id: number, purchaseReturn: Partial<PurchaseReturn>): Promise<PurchaseReturn> => {
    const response = await api.put<PurchaseReturn>(`/api/PurchaseReturn/${id}`, purchaseReturn);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/PurchaseReturn/${id}`);
  },
};