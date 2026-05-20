import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { AuthError, TooManyRequestsError } from '../utils/errors';
import { AUTH_CONFIG } from '../constants';
import { logger } from '../utils/logger';
import getRedisClient from '../utils/redisClient';

// In-memory fallback store for login attempts if Redis is unavailable
const loginAttempts = new Map<string, { count: number; firstAttempt: number }>();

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
    (req as any).userId = payload.userId;
    (req as any).merchantId = payload.merchantId;
    (req as any).user = {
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
      (req as any).userId = payload.userId;
      (req as any).merchantId = payload.merchantId;
      (req as any).user = {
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
    if (redis) {
      const key = `login:attempts:${email}`;
      const count = await redis.incr(key);
      if (count === 1) {
        await redis.expire(key, Math.ceil(AUTH_CONFIG.LOGIN_ATTEMPTS_WINDOW_MS / 1000));
      }

      if (count > AUTH_CONFIG.LOGIN_ATTEMPTS_LIMIT) {
        const ttl = (await redis.ttl(key)) || 0;
        const retryAfter = ttl;
        logger.warn('Rate limit exceeded (redis)', { email, attempts: count, retryAfter });
        res.status(429).json({
          success: false,
          message: 'Too many login attempts. Please try again later.',
          code: 'RATE_LIMIT_ERROR',
          retryAfter,
        });
        return;
      }

      // allow through
      return next();
    }
  } catch (err) {
    logger.warn('Redis rate limiter failed, falling back to in-memory', { err: err instanceof Error ? err.message : String(err) });
  }

  // Fallback: in-memory
  const now = Date.now();
  const attempt = loginAttempts.get(email);

  if (attempt) {
    if (now - attempt.firstAttempt > AUTH_CONFIG.LOGIN_ATTEMPTS_WINDOW_MS) {
      loginAttempts.delete(email);
    } else if (attempt.count >= AUTH_CONFIG.LOGIN_ATTEMPTS_LIMIT) {
      const retryAfter = Math.ceil((AUTH_CONFIG.LOGIN_ATTEMPTS_WINDOW_MS - (now - attempt.firstAttempt)) / 1000);
      logger.warn('Rate limit exceeded (memory)', { email, attempts: attempt.count, retryAfter });
      res.status(429).json({
        success: false,
        message: 'Too many login attempts. Please try again later.',
        code: 'RATE_LIMIT_ERROR',
        retryAfter,
      });
      return;
    }
  }

  next();
};

/**
 * Track failed login attempts
 */
export const trackLoginAttempt = async (email: string, success: boolean): Promise<void> => {
  try {
    if (redis) {
      const key = `login:attempts:${email}`;
      if (success) {
        await redis.del(key);
      } else {
        const count = await redis.incr(key);
        if (count === 1) {
          await redis.expire(key, Math.ceil(AUTH_CONFIG.LOGIN_ATTEMPTS_WINDOW_MS / 1000));
        }
      }
      return;
    }
  } catch (err) {
    logger.warn('Redis trackLoginAttempt failed, falling back to memory', { err: err instanceof Error ? err.message : String(err) });
  }

  // Fallback to memory
  if (success) {
    loginAttempts.delete(email);
  } else {
    const now = Date.now();
    const attempt = loginAttempts.get(email);
    if (attempt) {
      attempt.count++;
    } else {
      loginAttempts.set(email, { count: 1, firstAttempt: now });
    }
  }
};

/**
 * Reset login attempts for an email
 */
export const resetLoginAttempts = async (email: string): Promise<void> => {
  try {
    if (redis) {
      await redis.del(`login:attempts:${email}`);
      return;
    }
  } catch (err) {
    logger.warn('Redis resetLoginAttempts failed, falling back to memory', { err: err instanceof Error ? err.message : String(err) });
  }

  loginAttempts.delete(email);
};