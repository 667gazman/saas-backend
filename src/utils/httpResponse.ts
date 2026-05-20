import { Response } from 'express';

/**
 * HTTP response helpers - consistent response format
 */

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  code?: string;
  data?: T;
  metadata?: {
    timestamp: string;
    path?: string;
  };
}

/**
 * Send successful response (200)
 */
export const sendSuccess = <T>(
  res: Response,
  message: string,
  data?: T,
  statusCode: number = 200
): void => {
  const response: ApiResponse<T> = {
    success: true,
    message,
    data,
    metadata: {
      timestamp: new Date().toISOString(),
    },
  };
  res.status(statusCode).json(response);
};

/**
 * Send created response (201)
 */
export const sendCreated = <T>(
  res: Response,
  message: string,
  data?: T
): void => {
  const response: ApiResponse<T> = {
    success: true,
    message,
    data,
    metadata: {
      timestamp: new Date().toISOString(),
    },
  };
  res.status(201).json(response);
};

/**
 * Send paginated response
 */
export const sendPaginated = <T>(
  res: Response,
  data: T[],
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  }
): void => {
  const response = {
    success: true,
    data: {
      items: data,
      pagination,
    },
    metadata: {
      timestamp: new Date().toISOString(),
    },
  };
  res.status(200).json(response);
};

/**
 * Send error response
 */
export const sendError = (
  res: Response,
  message: string,
  statusCode: number = 400,
  code?: string
): void => {
  const response: ApiResponse = {
    success: false,
    message,
    code,
    metadata: {
      timestamp: new Date().toISOString(),
    },
  };
  res.status(statusCode).json(response);
};

/**
 * Send not found response (404)
 */
export const sendNotFound = (res: Response, message: string = 'Not found'): void => {
  sendError(res, message, 404, 'NOT_FOUND');
};

/**
 * Send unauthorized response (401)
 */
export const sendUnauthorized = (
  res: Response,
  message: string = 'Unauthorized'
): void => {
  sendError(res, message, 401, 'UNAUTHORIZED');
};

/**
 * Send forbidden response (403)
 */
export const sendForbidden = (res: Response, message: string = 'Forbidden'): void => {
  sendError(res, message, 403, 'FORBIDDEN');
};