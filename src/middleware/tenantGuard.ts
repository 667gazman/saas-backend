import { Request, Response, NextFunction } from 'express';
import { ForbiddenError, ValidationError } from '../utils/errors';
import { logger } from '../utils/logger';
import { ERROR_MESSAGES } from '../constants';

/**
 * Public routes that don't require merchant ID
 */
const PUBLIC_ROUTES = [
  '/api/health',
  '/api/auth/register',
  '/api/auth/login',
];

/**
 * Check if a route is public
 */
function isPublicRoute(path: string): boolean {
  return PUBLIC_ROUTES.some((route) => path.startsWith(route));
}

/**
 * Tenant middleware - extracts and validates merchant ID
 * Must run after authMiddleware for authenticated routes
 */
export const tenantMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const isPublic = isPublicRoute(req.path);

    // Public routes don't need tenant validation
    if (isPublic) {
      return next();
    }

    // Get merchantId from JWT (authenticated routes) or header (public routes)
    const merchantIdFromAuth = req.merchantId;
    const merchantIdFromHeader = req.headers['x-merchant-id'] as string;
    const merchantId = merchantIdFromAuth || merchantIdFromHeader;

    if (!merchantId) {
      logger.security('Missing merchant ID', {
        path: req.path,
        ip: req.ip,
      });
      throw new ValidationError(ERROR_MESSAGES.TENANT_REQUIRED);
    }

    // Validate merchantId format (should be CUID)
    if (!isValidMerchantId(merchantId)) {
      logger.security('Invalid merchant ID format', {
        merchantId: sanitizeMerchantId(merchantId),
        path: req.path,
        ip: req.ip,
      });
      throw new ValidationError(ERROR_MESSAGES.TENANT_INVALID);
    }

    // Set merchantId on request
    req.merchantId = merchantId;

    logger.debug('Tenant validated', {
      merchantId: sanitizeMerchantId(merchantId),
    });

    next();
  } catch (error) {
    if (error instanceof ValidationError || error instanceof ForbiddenError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    } else {
      logger.error('Tenant middleware error', {
        error: error instanceof Error ? error.message : String(error),
      });
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }
};

/**
 * Strict tenant guard - ensures authenticated user can only access their own tenant
 * Should run after authMiddleware on protected routes
 */
export const tenantGuardMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const userMerchantId = req.merchantId;
    const requestedMerchantId = req.params.merchantId || req.body?.merchantId;

    // If no merchantId in params/body, user can access
    if (!requestedMerchantId) {
      return next();
    }

    // Ensure userMerchantId is defined for comparison and sanitization
    if (userMerchantId === undefined) {
      throw new ForbiddenError(ERROR_MESSAGES.TENANT_INVALID);
    }

    // Verify user's merchantId matches requested merchantId
    if (userMerchantId !== requestedMerchantId) {
      logger.security('Cross-tenant access attempt', {
        userMerchantId: sanitizeMerchantId(userMerchantId),
        requestedMerchantId: sanitizeMerchantId(requestedMerchantId),
        userId: req.userId,
        path: req.path,
        ip: req.ip,
      });

      throw new ForbiddenError(ERROR_MESSAGES.TENANT_INVALID);
    }

    next();
  } catch (error) {
    if (error instanceof ForbiddenError) {
      res.status(403).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    } else {
      logger.error('Tenant guard middleware error', {
        error: error instanceof Error ? error.message : String(error),
      });
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }
};

/**
 * Validate merchantId format (basic CUID check)
 * CUID format: c[a-z0-9]{24}
 */
function isValidMerchantId(id: unknown): boolean {
  if (typeof id !== 'string') return false;
  if (id.length !== 25) return false;
  return /^c[a-z0-9]{24}$/.test(id);
}

/**
 * Sanitize merchantId for logging (show first 3 and last 3 chars)
 */
function sanitizeMerchantId(id: string): string {
  if (id.length <= 6) return '***';
  return `${id.substring(0, 3)}***${id.substring(id.length - 3)}`;
}
