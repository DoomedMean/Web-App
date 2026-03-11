import api from '../api';
import type { CustomAxiosRequestConfig } from '../api'
import type { User, LoginRequest, LoginResponse } from '../../types/user/index';

// Auth API
export const authAPI = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/api/Auth/Login', credentials, {
      skipAuthInterceptor: true // Skip auth interceptor for login endpoint
    } as CustomAxiosRequestConfig);
    return response.data;
  },

  refresh: async (): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/api/Auth/refresh');
    return response.data;
  },

  revoke: async (): Promise<void> => {
    await api.post('/api/Auth/revoke');
  },
  
  devLogin: async (): Promise<LoginResponse> => {
    // Get dev secret from environment variable (set in .env.development)
    const devSecret = import.meta.env.VITE_DEV_LOGIN_SECRET;

      const response = await api.post<LoginResponse>('/api/Auth/dev-login', 
      { secret: devSecret },
      {
        skipAuthInterceptor: true
      } as CustomAxiosRequestConfig
    );
    return response.data;
  },
  
  getCurrentUser: async (): Promise<User | null> => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
  
  /**
   * Validate session and get user info from JWT token
   * This ensures localStorage is in sync with actual token
   */
  validateSession: async (): Promise<User | null> => {
    try {
      const response = await api.get<User>('/api/Auth/validate-session');
      
      // Compare with localStorage
      const localUser = await authAPI.getCurrentUser();
      
      if (localUser && localUser.userID !== response.data.userID) {
        
        // Update localStorage with correct data from token
        localStorage.setItem('user', JSON.stringify(response.data));
      }
      
      return response.data;
    } catch (error) {
        if (import.meta.env.DEV) {
            console.error('Session validation failed:', error);
        }
      return null;
    }
  },
  
  logout: async () => {
    try {
      // Revoke refresh token on server (will clear cookies)
      await authAPI.revoke();
    } catch (error) {
        // Ignore errors during logout
        if (import.meta.env.DEV) {
            console.error('Revoke failed during logout:', error);
        }
    } finally {
      api.defaults.headers.common['Authorization'] = '';
      // Always clear localStorage
      localStorage.removeItem('user');

      // Trigger custom event for permission context to clear
      window.dispatchEvent(new Event('userLogout'));
    }
  },
};