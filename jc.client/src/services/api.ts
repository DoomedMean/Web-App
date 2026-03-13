import axios from 'axios';
import { authAPI } from './user/auth.api';
import type { AxiosRequestConfig } from 'axios';
import type { 
  LoginResponse,
} from '../types/user/index';
import { 
  showSessionReplacedNotification, 
  showSessionExpiredNotification, 
  showSessionTerminatedNotification 
} from '../utils/notifications';
import { getDeviceFingerprint } from '../utils/deviceFingerprint';


// Extend AxiosRequestConfig to include custom properties
export interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  skipAuthInterceptor?: boolean;
  _retry?: boolean;
}

// API Base URL
// Empty = use Vite proxy (same-origin requests)
// Vite proxy works for BOTH PC (localhost:60404) and Mobile (IP:60404)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Enable sending cookies with requests
});

// Track if refresh is in progress
let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

// Function to add subscriber waiting for token refresh
const subscribeTokenRefresh = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

// Function to notify all subscribers when token is refreshed
const onTokenRefreshed = (token: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

api.interceptors.request.use((config) => {
  // Add device fingerprint to all requests
  const deviceId = getDeviceFingerprint();
  config.headers['X-Device-Id'] = deviceId;
  return config;
});

// Handle 401 errors and refresh token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as CustomAxiosRequestConfig;

    // Skip interceptor for login and other auth endpoints that should handle their own errors
    if (originalRequest.skipAuthInterceptor) {
      return Promise.reject(error);
    }

    // Check if error has specific session termination codes
    if (error.response?.status === 401 && error.response?.data?.code) {
      const { code, details } = error.response.data;
      
      // Logout handler - will be called after user clicks OK on notification
      const handleLogoutAndRedirect = async () => {
        try {
          // Clear cookies on server
          await authAPI.revoke();
        } catch (err) {
            // Ignore errors during logout
            if (import.meta.env.DEV) {
                console.error('Revoke failed, but continuing with logout:', err);
            }
        } finally {
          // Clear local storage
          localStorage.removeItem('user');
          
          // Force redirect to login page
          window.location.replace('/');
        }
      };
      
      // Handle different session termination scenarios
      switch (code) {
        case 'SESSION_REPLACED':
          // Show notification that someone logged in from another device
          showSessionReplacedNotification(details, handleLogoutAndRedirect);
          break;
          
        case 'SESSION_EXPIRED':
          // Show notification that session expired
          showSessionExpiredNotification(details, handleLogoutAndRedirect);
          break;
          
        case 'SESSION_TERMINATED':
          // Show notification that session was terminated
          showSessionTerminatedNotification(details, handleLogoutAndRedirect);
          break;
          
        default:
          // Unknown code, logout immediately
          await handleLogoutAndRedirect();
          break;
      }
      
      return Promise.reject(error);
    }

    // If error is 401 and we haven't tried to refresh yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Wait for token to be refreshed
        return new Promise((resolve) => {
          subscribeTokenRefresh(() => {
            resolve(api(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const response = await axios.post<LoginResponse>(
          `${API_BASE_URL}/api/Auth/refresh`,
          {}, // Empty body - server reads refreshToken from cookie
          { withCredentials: true } // Send cookies
        );

        // Update user data in localStorage
        localStorage.setItem('user', JSON.stringify({
          userID: response.data.userID,
          userName: response.data.userName,
          roleID: response.data.roleID,
          roleName: response.data.roleName,
          isActive: response.data.isActive
        }));

        // Notify all subscribers
        onTokenRefreshed('refreshed');

        // Retry original request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, logout user
        await authAPI.logout();
        // Use replace instead of href to prevent back button issues
        window.location.replace('/');
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;