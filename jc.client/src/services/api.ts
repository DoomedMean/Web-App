import axios from 'axios';
import type { AxiosRequestConfig } from 'axios';
import type { 
  User, 
  Product, 
  LoginRequest, 
  LoginResponse, 
  Role,
  Supplier,
  Location,
  Reason,
  Category,
  Customer,
  ItemCondition,
  TransactionType,
  PurchaseOrderType,
  PurchaseOrder,
  PurchaseOrderDetail,
  PurchaseReceipt,
  PurchaseReturn,
  SalesOrder,
  SalesDelivered,
  SalesReturn
} from '../types';
import { 
  showSessionReplacedNotification, 
  showSessionExpiredNotification, 
  showSessionTerminatedNotification 
} from '../utils/notifications';

// Extend AxiosRequestConfig to include custom properties
interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  skipAuthInterceptor?: boolean;
  _retry?: boolean;
}

// API Base URL
// Empty = use Vite proxy (same-origin requests)
// Vite proxy works for BOTH PC (localhost:60404) and Mobile (IP:60404)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const api = axios.create({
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
      // Always clear localStorage
      localStorage.removeItem('user');
    }
  },
};

// User API
export const userAPI = {
  getAll: async (): Promise<User[]> => {
    const response = await api.get<User[]>('/api/User');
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
    const response = await api.get<Role[]>('/api/Role');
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

// Role API
export const roleAPI = {
  getAll: async (): Promise<Role[]> => {
    const response = await api.get<Role[]>('/api/Role');
    return response.data;
  },
  
  getById: async (id: number): Promise<Role> => {
    const response = await api.get<Role>(`/api/Role/${id}`);
    return response.data;
  },
  
  create: async (role: Partial<Role>): Promise<Role> => {
    const response = await api.post<Role>('/api/Role', role);
    return response.data;
  },
  
  update: async (id: number, role: Partial<Role>): Promise<Role> => {
    const response = await api.put<Role>(`/api/Role/${id}`, role);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/Role/${id}`);
  },
};

// Product API
export const productAPI = {
  getAll: async (): Promise<Product[]> => {
    const response = await api.get<Product[]>('/api/Product');
    return response.data;
  },
  
  getById: async (id: number): Promise<Product> => {
    const response = await api.get<Product>(`/api/Product/${id}`);
    return response.data;
  },
  
  create: async (product: Partial<Product>): Promise<Product> => {
    const response = await api.post<Product>('/api/Product', product);
    return response.data;
  },
  
  update: async (id: number, product: Partial<Product>): Promise<Product> => {
    const response = await api.put<Product>(`/api/Product/${id}`, product);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/Product/${id}`);
  },
  
  search: async (searchTerm: string): Promise<Product[]> => {
    const response = await api.get<Product[]>(`/api/Product/search?term=${searchTerm}`);
    return response.data;
  },
};

// Supplier API
export const supplierAPI = {
  getAll: async (): Promise<Supplier[]> => {
    const response = await api.get<Supplier[]>('/api/Supplier');
    return response.data;
  },
  
  getById: async (id: number): Promise<Supplier> => {
    const response = await api.get<Supplier>(`/api/Supplier/${id}`);
    return response.data;
  },
  
  create: async (supplier: Partial<Supplier>): Promise<Supplier> => {
    const response = await api.post<Supplier>('/api/Supplier', supplier);
    return response.data;
  },
  
  update: async (id: number, supplier: Partial<Supplier>): Promise<Supplier> => {
    const response = await api.put<Supplier>(`/api/Supplier/${id}`, supplier);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/Supplier/${id}`);
  },
};

// Location API
export const locationAPI = {
  getAll: async (): Promise<Location[]> => {
    const response = await api.get<Location[]>('/api/Location');
    return response.data;
  },
  
  getById: async (id: number): Promise<Location> => {
    const response = await api.get<Location>(`/api/Location/${id}`);
    return response.data;
  },
  
  create: async (location: Partial<Location>): Promise<Location> => {
    const response = await api.post<Location>('/api/Location', location);
    return response.data;
  },
  
  update: async (id: number, location: Partial<Location>): Promise<Location> => {
    const response = await api.put<Location>(`/api/Location/${id}`, location);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/Location/${id}`);
  },
};

// Reason API
export const reasonAPI = {
  getAll: async (): Promise<Reason[]> => {
    const response = await api.get<Reason[]>('/api/Reason');
    return response.data;
  },
  
  getById: async (id: number): Promise<Reason> => {
    const response = await api.get<Reason>(`/api/Reason/${id}`);
    return response.data;
  },
  
  create: async (reason: Partial<Reason>): Promise<Reason> => {
    const response = await api.post<Reason>('/api/Reason', reason);
    return response.data;
  },
  
  update: async (id: number, reason: Partial<Reason>): Promise<Reason> => {
    const response = await api.put<Reason>(`/api/Reason/${id}`, reason);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/Reason/${id}`);
  },
};

// Category API
export const categoryAPI = {
  getAll: async (): Promise<Category[]> => {
    const response = await api.get<Category[]>('/api/Category');
    return response.data;
  },
  
  getById: async (id: number): Promise<Category> => {
    const response = await api.get<Category>(`/api/Category/${id}`);
    return response.data;
  },
  
  create: async (category: Partial<Category>): Promise<Category> => {
    const response = await api.post<Category>('/api/Category', category);
    return response.data;
  },
  
  update: async (id: number, category: Partial<Category>): Promise<Category> => {
    const response = await api.put<Category>(`/api/Category/${id}`, category);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/Category/${id}`);
  },
};

// Customer API
export const customerAPI = {
  getAll: async (): Promise<Customer[]> => {
    const response = await api.get<Customer[]>('/api/Customer');
    return response.data;
  },
  
  getById: async (id: number): Promise<Customer> => {
    const response = await api.get<Customer>(`/api/Customer/${id}`);
    return response.data;
  },
  
  create: async (customer: Partial<Customer>): Promise<Customer> => {
    const response = await api.post<Customer>('/api/Customer', customer);
    return response.data;
  },
  
  update: async (id: number, customer: Partial<Customer>): Promise<Customer> => {
    const response = await api.put<Customer>(`/api/Customer/${id}`, customer);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/Customer/${id}`);
  },
};

// ItemCondition API
export const itemConditionAPI = {
  getAll: async (): Promise<ItemCondition[]> => {
    const response = await api.get<ItemCondition[]>('/api/ItemCondition');
    return response.data;
  },
  
  getById: async (id: number): Promise<ItemCondition> => {
    const response = await api.get<ItemCondition>(`/api/ItemCondition/${id}`);
    return response.data;
  },
  
  create: async (itemCondition: Partial<ItemCondition>): Promise<ItemCondition> => {
    const response = await api.post<ItemCondition>('/api/ItemCondition', itemCondition);
    return response.data;
  },
  
  update: async (id: number, itemCondition: Partial<ItemCondition>): Promise<ItemCondition> => {
    const response = await api.put<ItemCondition>(`/api/ItemCondition/${id}`, itemCondition);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/ItemCondition/${id}`);
  },
};

// TransactionType API
export const transactionTypeAPI = {
  getAll: async (): Promise<TransactionType[]> => {
    const response = await api.get<TransactionType[]>('/api/TransactionType');
    return response.data;
  },
  
  getById: async (id: number): Promise<TransactionType> => {
    const response = await api.get<TransactionType>(`/api/TransactionType/${id}`);
    return response.data;
  },
  
  create: async (transactionType: Partial<TransactionType>): Promise<TransactionType> => {
    const response = await api.post<TransactionType>('/api/TransactionType', transactionType);
    return response.data;
  },
  
  update: async (id: number, transactionType: Partial<TransactionType>): Promise<TransactionType> => {
    const response = await api.put<TransactionType>(`/api/TransactionType/${id}`, transactionType);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/TransactionType/${id}`);
  },
};

// PurchaseOrderType API
export const purchaseOrderTypeAPI = {
  getAll: async (): Promise<PurchaseOrderType[]> => {
    const response = await api.get<PurchaseOrderType[]>('/api/PurchaseOrderType');
    return response.data;
  },
  
  getById: async (id: number): Promise<PurchaseOrderType> => {
    const response = await api.get<PurchaseOrderType>(`/api/PurchaseOrderType/${id}`);
    return response.data;
  },
  
  create: async (purchaseOrderType: Partial<PurchaseOrderType>): Promise<PurchaseOrderType> => {
    const response = await api.post<PurchaseOrderType>('/api/PurchaseOrderType', purchaseOrderType);
    return response.data;
  },
  
  update: async (id: number, purchaseOrderType: Partial<PurchaseOrderType>): Promise<PurchaseOrderType> => {
    const response = await api.put<PurchaseOrderType>(`/api/PurchaseOrderType/${id}`, purchaseOrderType);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/PurchaseOrderType/${id}`);
  },
};

// Purchase Order API
export const purchaseOrderAPI = {
  getAll: async (): Promise<PurchaseOrder[]> => {
    const response = await api.get<PurchaseOrder[]>('/api/PurchaseOrder');
    return response.data;
  },
  
  getById: async (id: number): Promise<PurchaseOrder> => {
    const response = await api.get<PurchaseOrder>(`/api/PurchaseOrder/${id}`);
    return response.data;
  },
  
  create: async (purchaseOrder: Partial<PurchaseOrder> | any): Promise<PurchaseOrder> => {
    const response = await api.post<PurchaseOrder>('/api/PurchaseOrder', purchaseOrder);
    return response.data;
  },
  
  update: async (id: number, purchaseOrder: Partial<PurchaseOrder> | any): Promise<PurchaseOrder> => {
    const response = await api.put<PurchaseOrder>(`/api/PurchaseOrder/${id}`, purchaseOrder);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/PurchaseOrder/${id}`);
  },
};

// Purchase Order Detail API
export const purchaseOrderDetailAPI = {  
  getById: async (id: number): Promise<PurchaseOrderDetail> => {
    const response = await api.get<PurchaseOrderDetail>(`/api/PurchaseOrderDetail/${id}`);
    return response.data;
  },
  
  create: async (purchaseOrderDetail: Partial<PurchaseOrderDetail> | any): Promise<PurchaseOrderDetail> => {
    const response = await api.post<PurchaseOrderDetail>('/api/PurchaseOrderDetail', purchaseOrderDetail);
    return response.data;
  },
  
  update: async (id: number, purchaseOrderDetail: Partial<PurchaseOrderDetail> | any): Promise<PurchaseOrderDetail> => {
    const response = await api.put<PurchaseOrderDetail>(`/api/PurchaseOrderDetail/${id}`, purchaseOrderDetail);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/PurchaseOrderDetail/${id}`);
  },
};

// Purchase Receipt API
export const purchaseReceiptAPI = {
  getAll: async (): Promise<PurchaseReceipt[]> => {
    const response = await api.get<PurchaseReceipt[]>('/api/PurchaseReceipt');
    return response.data;
  },
  
  getById: async (id: number): Promise<PurchaseReceipt> => {
    const response = await api.get<PurchaseReceipt>(`/api/PurchaseReceipt/${id}`);
    return response.data;
  },
  
  create: async (purchaseReceipt: Partial<PurchaseReceipt>): Promise<PurchaseReceipt> => {
    const response = await api.post<PurchaseReceipt>('/api/PurchaseReceipt', purchaseReceipt);
    return response.data;
  },
  
  update: async (id: number, purchaseReceipt: Partial<PurchaseReceipt>): Promise<PurchaseReceipt> => {
    const response = await api.put<PurchaseReceipt>(`/api/PurchaseReceipt/${id}`, purchaseReceipt);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/PurchaseReceipt/${id}`);
  },
};

// Purchase Return API
export const purchaseReturnAPI = {
  getAll: async (): Promise<PurchaseReturn[]> => {
    const response = await api.get<PurchaseReturn[]>('/api/PurchaseReturn');
    return response.data;
  },
  
  getById: async (id: number): Promise<PurchaseReturn> => {
    const response = await api.get<PurchaseReturn>(`/api/PurchaseReturn/${id}`);
    return response.data;
  },
  
  create: async (purchaseReturn: Partial<PurchaseReturn>): Promise<PurchaseReturn> => {
    const response = await api.post<PurchaseReturn>('/api/PurchaseReturn', purchaseReturn);
    return response.data;
  },
  
  update: async (id: number, purchaseReturn: Partial<PurchaseReturn>): Promise<PurchaseReturn> => {
    const response = await api.put<PurchaseReturn>(`/api/PurchaseReturn/${id}`, purchaseReturn);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/PurchaseReturn/${id}`);
  },
};

// Sales Order API
export const salesOrderAPI = {
  getAll: async (): Promise<SalesOrder[]> => {
    const response = await api.get<SalesOrder[]>('/api/SalesOrder');
    return response.data;
  },
  
  getById: async (id: number): Promise<SalesOrder> => {
    const response = await api.get<SalesOrder>(`/api/SalesOrder/${id}`);
    return response.data;
  },
  
  create: async (salesOrder: Partial<SalesOrder> | any): Promise<SalesOrder> => {
    const response = await api.post<SalesOrder>('/api/SalesOrder', salesOrder);
    return response.data;
  },
  
  update: async (id: number, salesOrder: Partial<SalesOrder> | any): Promise<SalesOrder> => {
    const response = await api.put<SalesOrder>(`/api/SalesOrder/${id}`, salesOrder);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/SalesOrder/${id}`);
  },
};

// Sales Delivery API
export const salesDeliveredAPI = {
  getAll: async (): Promise<SalesDelivered[]> => {
    const response = await api.get<SalesDelivered[]>('/api/SalesDelivered');
    return response.data;
  },
  
  getById: async (id: number): Promise<SalesDelivered> => {
    const response = await api.get<SalesDelivered>(`/api/SalesDelivered/${id}`);
    return response.data;
  },
  
  create: async (salesDelivered: Partial<SalesDelivered>): Promise<SalesDelivered> => {
    const response = await api.post<SalesDelivered>('/api/SalesDelivered', salesDelivered);
    return response.data;
  },
  
  update: async (id: number, salesDelivered: Partial<SalesDelivered>): Promise<SalesDelivered> => {
    const response = await api.put<SalesDelivered>(`/api/SalesDelivered/${id}`, salesDelivered);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/SalesDelivered/${id}`);
  },
};

// Sales Return API
export const salesReturnAPI = {
  getAll: async (): Promise<SalesReturn[]> => {
    const response = await api.get<SalesReturn[]>('/api/SalesReturn');
    return response.data;
  },
  
  getById: async (id: number): Promise<SalesReturn> => {
    const response = await api.get<SalesReturn>(`/api/SalesReturn/${id}`);
    return response.data;
  },
  
  create: async (salesReturn: Partial<SalesReturn>): Promise<SalesReturn> => {
    const response = await api.post<SalesReturn>('/api/SalesReturn', salesReturn);
    return response.data;
  },
  
  update: async (id: number, salesReturn: Partial<SalesReturn>): Promise<SalesReturn> => {
    const response = await api.put<SalesReturn>(`/api/SalesReturn/${id}`, salesReturn);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/SalesReturn/${id}`);
  },
};

export default api;
