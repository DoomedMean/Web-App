import api from '../api';
import type { User } from '../../types/user';
import type { Role } from '../../types/master/index';


// User API
export const userAPI = {
  getAll: async (isMasterPage: boolean = false): Promise<User[]> => {
    const response = await api.get<User[]>('/api/User', {
      params: { isMasterPage },
    });
    return response.data;
  },
  
  getById: async (id: number): Promise<User> => {
    const response = await api.get<User>(`/api/User/${id}`);
    return response.data;
  },
  
  create: async (user: Partial<User>): Promise<User> => {
    const response = await api.post<User>('/api/User', user);
    return response.data;
  },
  
  update: async (id: number, user: Partial<User>): Promise<User> => {
    const response = await api.put<User>(`/api/User/${id}`, user);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/User/${id}`);
  },
  
  search: async (searchTerm: string): Promise<User[]> => {
    const response = await api.get<User[]>(`/api/User/search?term=${searchTerm}`);
    return response.data;
  },

  getRoles: async (): Promise<Role[]> => {
    const response = await api.get<Role[]>('/api/master/Role');
    return response.data;
  },

  changePassword: async (data: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Promise<{ message: string }> => {
    const response = await api.post<{ message: string }>('/api/User/change-password', data);
    return response.data;
  },

  resetPassword: async (data: {
    userName: string;
    newPassword: string;
    confirmPassword: string;
  }): Promise<{ message: string }> => {
    const response = await api.post<{ message: string }>('/api/User/reset-password', data);
    return response.data;
  },
};