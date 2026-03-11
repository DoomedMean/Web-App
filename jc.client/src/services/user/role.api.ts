import api from '../api';
import type { Role, CreateRoleDto, UpdateRoleDto } from '../../types/user/index';

export const roleAPI = {
  getAll: async (isMasterPage: boolean = false): Promise<Role[]> => {
    const response = await api.get<Role[]>('/api/Role', {
      params: { isMasterPage },
    });
    return response.data;
  },

  getById: async (id: number): Promise<Role> => {
    const response = await api.get<Role>(`/api/Role/${id}`);
    return response.data;
  },

  create: async (role: CreateRoleDto): Promise<Role> => {
    const response = await api.post<Role>('/api/Role', role);
    return response.data;
  },

  update: async (id: number, role: UpdateRoleDto): Promise<void> => {
    await api.put(`/api/Role/${id}`, role);
  },

    delete: async (id: number): Promise<void> => {
    await api.delete(`/api/Role/${id}`);
  },

    toggleStatus: async (id: number): Promise<void> => {
    await api.patch(`/api/Role/${id}/status`);
  },
};
