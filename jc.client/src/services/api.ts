import axios from 'axios';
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
  PurchaseOrder,
  PurchaseReceipt,
  PurchaseReturn
} from '../types';

// Use environment variable or fallback to localhost
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/api/Auth/Login', credentials);
    return response.data;
  },
  
  getCurrentUser: async (): Promise<User | null> => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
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
  
  create: async (purchaseOrder: Partial<PurchaseOrder>): Promise<PurchaseOrder> => {
    const response = await api.post<PurchaseOrder>('/api/PurchaseOrder', purchaseOrder);
    return response.data;
  },
  
  update: async (id: number, purchaseOrder: Partial<PurchaseOrder>): Promise<PurchaseOrder> => {
    const response = await api.put<PurchaseOrder>(`/api/PurchaseOrder/${id}`, purchaseOrder);
    return response.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/PurchaseOrder/${id}`);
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

export default api;
