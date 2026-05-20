/**
 * Error metadata structure for tracing and debugging
 */
interface ErrorMetadata {
  requestId?: string;
  userId?: string;
  merchantId?: string;
  timestamp?: string;
  context?: Record<string, unknown>;
  retryAfter?: number;
}

/**
 * Base application error with metadata support
 * @internal Used as parent for all custom application errors
 */
export class AppError extends Error {
  public readonly metadata: ErrorMetadata;
  public readonly code: string;

  constructor(
    public statusCode: number,
    message: string,
    code: string = 'INTERNAL_ERROR',
    metadata: ErrorMetadata = {}
  ) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.metadata = {
      timestamp: new Date().toISOString(),
      ...metadata,
    };
    Error.captureStackTrace(this, this.constructor);
  }

  /**
   * Convert error to JSON safe format
   */
  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      statusCode: this.statusCode,
      metadata: this.metadata,
    };
  }
}

/**
 * Validation error (400 Bad Request)
 */
export class ValidationError extends AppError {
  constructor(message: string, metadata?: ErrorMetadata) {
    super(400, message, 'VALIDATION_ERROR', metadata);
    this.name = 'ValidationError';
  }
}

/**
 * Authentication error (401 Unauthorized)
 */
export class AuthError extends AppError {
  constructor(message: string = 'Unauthorized', metadata?: ErrorMetadata) {
    super(401, message, 'AUTH_ERROR', metadata);
    this.name = 'AuthError';
  }
}

/**
 * Authorization error (403 Forbidden)
 */
export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden', metadata?: ErrorMetadata) {
    super(403, message, 'FORBIDDEN_ERROR', metadata);
    this.name = 'ForbiddenError';
  }
}

/**
 * Resource not found error (404 Not Found)
 */
export class NotFoundError extends AppError {
  constructor(resource: string, metadata?: ErrorMetadata) {
    super(404, `${resource} not found`, 'NOT_FOUND_ERROR', metadata);
    this.name = 'NotFoundError';
  }
}

/**
 * Conflict error - usually duplicate unique constraint (409 Conflict)
 */
export class ConflictError extends AppError {
  constructor(message: string, metadata?: ErrorMetadata) {
    super(409, message, 'CONFLICT_ERROR', metadata);
    this.name = 'ConflictError';
  }
}

/**
 * Too many requests - rate limiting (429)
 */
export class TooManyRequestsError extends AppError {
  constructor(
    message: string = 'Too many requests',
    retryAfter?: number,
    metadata?: ErrorMetadata
  ) {
    super(429, message, 'RATE_LIMIT_ERROR', {
      ...metadata,
      retryAfter,
    });
    this.name = 'TooManyRequestsError';
  }
}

/**
 * Internal server error (500)
 */
export class InternalServerError extends AppError {
  constructor(message: string = 'Internal server error', metadata?: ErrorMetadata) {
    super(500, message, 'INTERNAL_SERVER_ERROR', metadata);
    this.name = 'InternalServerError';
  }
}