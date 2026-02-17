import api from '../api';
import type { PurchaseOrderType } from '../../types/master/index';

export const purchaseOrderTypeAPI = {
  getAll: async (isMasterPage: boolean = false): Promise<PurchaseOrderType[]> => {
    const response = await api.get<PurchaseOrderType[]>('/api/master/PurchaseOrderType', {
      params: { isMasterPage },
    });
    return response.data;
  },
  
  getById: async (id: number): Promise<PurchaseOrderType> => {
    const response = await api.get<PurchaseOrderType>(`/api/master/PurchaseOrderType/${id}`);
    return response.data;
  },
  
  create: async (purchaseOrderType: Partial<PurchaseOrderType>): Promise<PurchaseOrderType> => {
    const response = await api.post<PurchaseOrderType>('/api/master/PurchaseOrderType', purchaseOrderType);
    return response.data;
  },
  
  update: async (id: number, purchaseOrderType: Partial<PurchaseOrderType>): Promise<PurchaseOrderType> => {
    const response = await api.put<PurchaseOrderType>(`/api/master/PurchaseOrderType/${id}`, purchaseOrderType);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/master/PurchaseOrderType/${id}`);
  },

  toggleStatus: async (id: number): Promise<PurchaseOrderType> => {
    const response = await api.patch<PurchaseOrderType>(`/api/master/PurchaseOrderType/${id}/status`);
    return response.data;
  },
};