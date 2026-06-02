import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { AuthError, TooManyRequestsError } from '../utils/errors';
import { logger } from '../utils/logger';
import getRedisClient from '../utils/redisClient';
import { authService } from '../services/authService'; // Import authService

const redis = getRedisClient();

/**
 * Auth middleware - validates JWT token
 */
export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new AuthError('No token provided');
    }

    const payload = verifyToken(token);

    // Attach user to request
    req.userId = payload.userId;
    req.merchantId = payload.merchantId;
    req.user = {
      id: payload.userId,
      email: payload.email,
      merchantId: payload.merchantId,
    };

    logger.info('Auth success', {
      userId: payload.userId,
      merchantId: payload.merchantId,
    });

    next();
  } catch (error) {
    logger.warn('Auth failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
      path: req.path,
    });

    if (error instanceof AuthError) {
      res.status(401).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    } else {
      res.status(401).json({
        success: false,
        message: 'Invalid token',
        code: 'AUTH_ERROR',
      });
    }
  }
};

/**
 * Optional auth middleware - doesn't fail if no token
 */
export const optionalAuthMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (token) {
      const payload = verifyToken(token);
      req.userId = payload.userId;
      req.merchantId = payload.merchantId;
      req.user = {
        id: payload.userId,
        email: payload.email,
        merchantId: payload.merchantId,
      };
    }

    next();
  } catch (error) {
    // Silently continue if token is invalid
    next();
  }
};

/**
 * Rate limit for login attempts
 */
export const loginRateLimitMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const email = (req.body?.email as string) || req.ip || 'unknown';

  try {
    const { exceeded, retryAfter } = await authService.isLoginLimitExceeded(email);
    if (exceeded) {
      logger.warn('Rate limit exceeded', { email, retryAfter });
      res.status(429).json({
        success: false,
        message: 'Too many login attempts. Please try again later.',
        code: 'RATE_LIMIT_ERROR',
        retryAfter,
      });
      return;
    }
    next();
  } catch (error) {
    // If there's an error in the rate limiter itself, still allow the request to proceed
    // but log the error. This prevents the rate limiter from becoming a single point of failure.
    logger.error('Error in loginRateLimitMiddleware', { error: error instanceof Error ? error.message : String(error) });
    next();
  }
};