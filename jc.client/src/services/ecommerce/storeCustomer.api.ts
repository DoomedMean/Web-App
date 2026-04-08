import api from '../api';
import type { StoreCustomerAccount, CreateStoreCustomerDto } from '../../types/ecommerce';

export const storeCustomerAPI = {
  getAll: async (): Promise<StoreCustomerAccount[]> => {
    const response = await api.get<StoreCustomerAccount[]>('/api/store/User');
    return response.data;
  },

  getById: async (id: string): Promise<StoreCustomerAccount> => {
    const response = await api.get<StoreCustomerAccount>(`/api/store/User/${id}`);
    return response.data;
  },

  create: async (dto: CreateStoreCustomerDto): Promise<void> => {
    const formData = new FormData();
    formData.append('name', dto.name);
    formData.append('email', dto.email);
    formData.append('password', dto.password);
    formData.append('phoneNumber', dto.phoneNumber);
    formData.append('birthPlace', dto.birthPlace);
    formData.append('birthDate', dto.birthDate);
    formData.append('address', dto.address);
    formData.append('gender', dto.gender);
    await api.post('/api/store/User/register', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  toggleActive: async (id: string, isActive: boolean): Promise<void> => {
    await api.put(`/api/store/User/${id}`, { isActive });
  },
};
