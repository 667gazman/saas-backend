/**
 * Authentication types
 */

/**
 * Register request input
 */
export interface RegisterInput {
  merchantName: string;
  email: string;
  password: string;
  phone: string;
  address: string;
}

/**
 * Login request input
 */
export interface LoginInput {
  email: string;
  password: string;
}

/**
 * JWT payload
 */
export interface JwtPayload {
  userId: string;
  merchantId: string;
  email: string;
}

/**
 * Register response
 */
export interface RegisterResponse {
  success: boolean;
  message: string;
  data: {
    merchant: {
      id: string;
      name: string;
      email: string;
    };
    user: {
      id: string;
      email: string;
    };
    token: string;
  };
}

/**
 * Login response
 */
export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    merchant: {
      id: string;
      name: string;
      email: string;
    };
    user: {
      id: string;
      email: string;
    };
    token: string;
  };
}

/**
 * Get current user response
 */
export interface GetCurrentUserResponse {
  success: boolean;
  data: {
    user: {
      id: string;
      email: string;
    };
    merchant: {
      id: string;
      name: string;
    };
  };
}

/**
 * User data
 */
export interface User {
  id: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  merchantId: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Merchant data
 */
export interface Merchant {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}