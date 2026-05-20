import { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError, AuthError, NotFoundError } from '../utils/errors';
import { logger } from '../utils/logger';
import { ZodError } from 'zod';

/**
 * Global error handler middleware
 * Must be last middleware in app.ts
 */
export const errorHandler = (
  error: Error | AppError | ZodError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const requestId = (req as any).requestId || 'unknown';

  // Log error
  if (error instanceof AppError) {
    logger.error(`[${requestId}] ${error.name}`, {
      message: error.message,
      code: error.code,
      statusCode: error.statusCode,
      metadata: error.metadata,
      path: req.path,
      method: req.method,
    });
  } else if (error instanceof ZodError) {
    logger.warn(`[${requestId}] Validation Error`, {
      issues: error.issues,
      path: req.path,
      method: req.method,
    });
  } else {
    logger.error(`[${requestId}] Unhandled Error`, {
      name: error.name,
      message: error.message,
      stack: error.stack,
      path: req.path,
      method: req.method,
    });
  }

  // Handle AppError
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
      code: error.code,
      ...(process.env.NODE_ENV === 'development' && { metadata: error.metadata }),
    });
    return;
  }

  // Handle Zod validation error
  if (error instanceof ZodError) {
    const message = error.issues[0]?.message || 'Validation error';
    res.status(400).json({
      success: false,
      message,
      code: 'VALIDATION_ERROR',
      ...(process.env.NODE_ENV === 'development' && {
        details: error.issues,
      }),
    });
    return;
  }

  // Handle Prisma errors
  if (error.message.includes('Prisma')) {
    let statusCode = 500;
    let message = 'Database error';

    if (error.message.includes('P2002')) {
      statusCode = 409;
      message = 'Duplicate entry';
    } else if (error.message.includes('P2025')) {
      statusCode = 404;
      message = 'Record not found';
    } else if (error.message.includes('P2014')) {
      statusCode = 400;
      message = 'Invalid relation';
    }

    res.status(statusCode).json({
      success: false,
      message,
      code: 'DATABASE_ERROR',
      ...(process.env.NODE_ENV === 'development' && {
        details: error.message,
      }),
    });
    return;
  }

  // Handle JWT errors
  if (error.message.includes('jwt')) {
    res.status(401).json({
      success: false,
      message: 'Invalid token',
      code: 'AUTH_ERROR',
    });
    return;
  }

  // Default internal server error
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    code: 'INTERNAL_ERROR',
    ...(process.env.NODE_ENV === 'development' && {
      details: error.message,
      stack: error.stack,
    }),
  });
};