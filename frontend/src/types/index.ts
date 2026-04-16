export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  role: string;
  expiresAt: string;
}

export interface UserProfile {
  id: number;
  username: string;
  role: string;
  createdAt: string;
}

export interface Material {
  id: number;
  name: string;
  color: string;
  currentStock: number;
  minimumRequiredStock: number;
  isLowStock: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MaterialListResponse {
  items: Material[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface CreateMaterialRequest {
  name: string;
  color: string;
  currentStock: number;
  minimumRequiredStock: number;
}

export interface UpdateMaterialRequest {
  name: string;
  color: string;
  minimumRequiredStock: number;
}

export interface StockTransaction {
  id: number;
  materialId: number;
  materialName: string;
  materialColor: string;
  quantity: number;
  transactionType: 'Add' | 'Consume';
  transactionDate: string;
  notes: string | null;
}

export interface TransactionListResponse {
  items: StockTransaction[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface CreateTransactionRequest {
  materialId: number;
  quantity: number;
  transactionType: string;
  notes?: string;
}

export interface ErrorResponse {
  message: string;
  errors?: Record<string, string[]>;
}
