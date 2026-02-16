import api from '../api';
import type { TransactionType } from '../../types/master/index';

export const transactionTypeAPI = {
  getAll: async (isMasterPage: boolean = false): Promise<TransactionType[]> => {
    const response = await api.get<TransactionType[]>('/api/master/TransactionType', {
      params: { isMasterPage },
    });
    return response.data;
  },
  
  getById: async (id: number): Promise<TransactionType> => {
    const response = await api.get<TransactionType>(`/api/master/TransactionType/${id}`);
    return response.data;
  },
  
  create: async (transactionType: Partial<TransactionType>): Promise<TransactionType> => {
    const response = await api.post<TransactionType>('/api/master/TransactionType', transactionType);
    return response.data;
  },
  
  update: async (id: number, transactionType: Partial<TransactionType>): Promise<TransactionType> => {
    const response = await api.put<TransactionType>(`/api/master/TransactionType/${id}`, transactionType);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/master/TransactionType/${id}`);
  },
};