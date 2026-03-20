import { api } from './api';

export interface VersionInfo {
  version: string;
  commitHash: string;
  buildDate: string;
  environment: string;
}

export const versionAPI = {
  getVersion: async (): Promise<VersionInfo> => {
    const response = await api.get<VersionInfo>('/api/shared/version');
    return response.data;
  },
  
  getSimpleVersion: async (): Promise<{ version: string }> => {
    const response = await api.get<{ version: string }>('/api/shared/version-simple');
    return response.data;
  },
};

export const excelAPI = {
  getTemplate: async () => {
    return await api.get('/api/shared/excel-template', { responseType: 'blob' });
  },
}