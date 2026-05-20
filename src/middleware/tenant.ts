import { Request, Response, NextFunction } from 'express';

/**
 * Tenant middleware
 * Attaches merchantId from JWT payload or header
 */
export const tenantMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    // Get merchantId from JWT payload (set by auth middleware)
    const merchantId = (req as any).user?.merchantId || (req as any).merchantId;

    // Or from header for testing
    const headerMerchantId = req.headers['x-merchant-id'] as string;

    if (merchantId) {
      (req as any).merchantId = merchantId;
    } else if (headerMerchantId) {
      (req as any).merchantId = headerMerchantId;
    }

    next();
  } catch (error) {
    next(error);
  }
};