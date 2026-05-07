// Response générique
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

// User/Auth
export interface JwtPayload {
  userId: string;
  merchantId: string;
  email: string;
}

// Merchant
export interface MerchantRequest {
  name: string;
  email: string;
  phone: string;
}

// Error
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}