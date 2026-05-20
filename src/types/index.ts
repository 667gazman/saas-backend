/**
 * Global API Response Interface
 */
export interface ApiResponse<T = Record<string, unknown>> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

/**
 * JWT Payload - Strongly typed token claims
 */
export interface JwtPayload {
  userId: string;
  merchantId: string;
  email: string;
  iat?: number;
  exp?: number;
}

/**
 * Merchant Request DTO
 */
export interface MerchantRequest {
  name: string;
  email: string;
  phone: string;
  address: string;
}

/**
 * User Context - Available on request after auth middleware
 */
export interface UserContext {
  id: string;
  email: string;
  name: string;
  merchantId: string;
  role: 'merchant' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Pagination Info
 */
export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

/**
 * Paginated Response
 */
export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationInfo;
}

/**
 * Query Params for Pagination
 */
export interface PaginationQuery {
  page: number;
  limit: number;
}

/**
 * Error Response
 */
export interface ErrorResponse {
  success: false;
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}