import { useContext } from 'react';
import { PermissionContext } from '../contexts/PermissionContext';
import type { PermissionContextType } from '../contexts/PermissionContext';

export const usePermissions = (): PermissionContextType => {
  const context = useContext(PermissionContext);
  if (context === undefined) {
    throw new Error('usePermissions must be used within a PermissionProvider');
  }
  return context;
};
