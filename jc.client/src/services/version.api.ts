import { api } from './api';

export interface VersionInfo {
  version: string;
  commitHash: string;
  buildDate: string;
  environment: string;
}

export const versionAPI = {
  getVersion: async (): Promise<VersionInfo> => {
    const response = await api.get<VersionInfo>('/api/version');
    return response.data;
  },
  
  getSimpleVersion: async (): Promise<{ version: string }> => {
    const response = await api.get<{ version: string }>('/api/version/simple');
    return response.data;
  },
};
