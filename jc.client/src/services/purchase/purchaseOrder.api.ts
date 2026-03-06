import { api } from '../api';
import type { PurchaseOrder, PurchaseOrderDetail, PurchaseOrderRequest } from '../../types/purchase/index';
import type { PagedResult } from '../../types';

// Purchase Order API
export const purchaseOrderAPI = {
  getAll: async (): Promise<PurchaseOrder[]> => {
    const response = await api.get<PurchaseOrder[]>('/api/PurchaseOrder/all-list');
    return response.data;
  },

  getPage: async (request: PurchaseOrderRequest): Promise<PagedResult<PurchaseOrder>> => {
      const response = await api.get<PagedResult<PurchaseOrder>>("/api/PurchaseOrder", {
        params: request,
      });
    return response.data;
  },
  
  getById: async (id: number): Promise<PurchaseOrder> => {
    const response = await api.get<PurchaseOrder>(`/api/PurchaseOrder/${id}`);
    return response.data;
  },
  
  create: async (purchaseOrder: Partial<PurchaseOrder> | any): Promise<PurchaseOrder> => {
    const response = await api.post<PurchaseOrder>('/api/PurchaseOrder', purchaseOrder);
    return response.data;
  },
  
  update: async (id: number, purchaseOrder: Partial<PurchaseOrder> | any): Promise<PurchaseOrder> => {
    const response = await api.put<PurchaseOrder>(`/api/PurchaseOrder/${id}`, purchaseOrder);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/PurchaseOrder/${id}`);
  },

  getAvailablesPOs: async (): Promise<PurchaseOrder[]> => {
    const response = await api.get<PurchaseOrder[]>('/api/PurchaseOrder/available-pos');
    return response.data;
  },

  void: async (id: number, voidForm: { reasonID: number; description?: string }): Promise<void> => {
    await api.post(`/api/PurchaseOrder/${id}/void`, voidForm);
  }
};

// Purchase Order Detail API
export const purchaseOrderDetailAPI = {  
  getById: async (id: number): Promise<PurchaseOrderDetail> => {
    const response = await api.get<PurchaseOrderDetail>(`/api/PurchaseOrderDetail/${id}`);
    return response.data;
  },
  
  create: async (purchaseOrderDetail: Partial<PurchaseOrderDetail> | any): Promise<PurchaseOrderDetail> => {
    const response = await api.post<PurchaseOrderDetail>('/api/PurchaseOrderDetail', purchaseOrderDetail);
    return response.data;
  },
  
  update: async (id: number, purchaseOrderDetail: Partial<PurchaseOrderDetail> | any): Promise<PurchaseOrderDetail> => {
    const response = await api.put<PurchaseOrderDetail>(`/api/PurchaseOrderDetail/${id}`, purchaseOrderDetail);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/PurchaseOrderDetail/${id}`);
  },
};