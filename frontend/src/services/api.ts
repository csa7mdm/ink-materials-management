import axios, { AxiosError } from 'axios';
import type {
  LoginRequest, LoginResponse, Material, MaterialListResponse,
  CreateMaterialRequest, UpdateMaterialRequest, TransactionListResponse,
  CreateTransactionRequest, StockTransaction, UserProfile,
} from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authApi = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const res = await api.post<LoginResponse>('/auth/login', data);
    return res.data;
  },
  getProfile: async (): Promise<UserProfile> => {
    const res = await api.get<UserProfile>('/auth/me');
    return res.data;
  },
};

// Materials
export const materialsApi = {
  getAll: async (params?: {
    search?: string; page?: number; pageSize?: number; lowStockOnly?: boolean;
  }): Promise<MaterialListResponse> => {
    const res = await api.get<MaterialListResponse>('/materials', { params });
    return res.data;
  },
  getById: async (id: number): Promise<Material> => {
    const res = await api.get<Material>(`/materials/${id}`);
    return res.data;
  },
  create: async (data: CreateMaterialRequest): Promise<Material> => {
    const res = await api.post<Material>('/materials', data);
    return res.data;
  },
  update: async (id: number, data: UpdateMaterialRequest): Promise<Material> => {
    const res = await api.put<Material>(`/materials/${id}`, data);
    return res.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/materials/${id}`);
  },
  getLowStock: async (): Promise<Material[]> => {
    const res = await api.get<Material[]>('/materials/low-stock');
    return res.data;
  },
};

// Transactions
export const transactionsApi = {
  getAll: async (params?: {
    materialId?: number; type?: string; page?: number; pageSize?: number;
  }): Promise<TransactionListResponse> => {
    const res = await api.get<TransactionListResponse>('/transactions', { params });
    return res.data;
  },
  create: async (data: CreateTransactionRequest): Promise<StockTransaction> => {
    const res = await api.post<StockTransaction>('/transactions', data);
    return res.data;
  },
  getByMaterial: async (materialId: number, page = 1, pageSize = 20): Promise<TransactionListResponse> => {
    const res = await api.get<TransactionListResponse>(
      `/transactions/material/${materialId}`, { params: { page, pageSize } });
    return res.data;
  },
};

export function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError && error.response?.data) {
    const data = error.response.data as { message?: string; errors?: Record<string, string[]> };
    if (data.errors) {
      return Object.values(data.errors).flat().join('. ');
    }
    return data.message || 'An error occurred';
  }
  return 'An unexpected error occurred';
}
