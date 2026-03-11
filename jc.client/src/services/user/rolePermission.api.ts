import api from '../api';
import type { RolePermission } from '../../types/master/index';

export const rolePermissionAPI = {
  // Get all permissions for a role
  getByRoleId: async (roleId: number): Promise<RolePermission[]> => {
    const response = await api.get<RolePermission[]>(`/api/master/RolePermission/role/${roleId}`);
    return response.data;
  },

  // Get permission for specific role and module
  getByRoleAndModule: async (roleId: number, module: string): Promise<RolePermission> => {
    const response = await api.get<RolePermission>(`/api/master/RolePermission/role/${roleId}/module/${module}`);
    return response.data;
  },

  // Get current user's permissions
  getMyPermissions: async (): Promise<Record<string, RolePermission>> => {
    const response = await api.get<Record<string, RolePermission>>('/api/master/RolePermission/user/me');
    return response.data;
  },

  // Check if role has specific permission
  checkPermission: async (roleId: number, module: string, permission: string): Promise<{ hasPermission: boolean }> => {
    const response = await api.get<{ hasPermission: boolean }>(
      `/api/master/RolePermission/role/${roleId}/check`,
      { params: { module, permission } }
    );
    return response.data;
  },

  // Create new permission
  create: async (permission: Omit<RolePermission, 'module' | 'view' | 'add' | 'update'> & { module: string; view: boolean; add: boolean; update: boolean }): Promise<RolePermission> => {
    const response = await api.post<RolePermission>('/api/master/RolePermission', permission);
    return response.data;
  },

  // Update permission
  update: async (roleId: number, module: string, permission: Partial<RolePermission>): Promise<void> => {
    await api.put(`/api/master/RolePermission/role/${roleId}/module/${module}`, permission);
  },

  // Bulk update permissions
  updateBulk: async (roleId: number, permissions: Array<{ module: string; view: boolean; add: boolean; update: boolean }>): Promise<void> => {
    await api.put(`/api/master/RolePermission/role/${roleId}/bulk`, permissions);
  },

  // Delete permission
  delete: async (roleId: number, module: string): Promise<void> => {
    await api.delete(`/api/master/RolePermission/role/${roleId}/module/${module}`);
  },

  // Delete all permissions for a role
  deleteByRole: async (roleId: number): Promise<void> => {
    await api.delete(`/api/master/RolePermission/role/${roleId}`);
  },
};
