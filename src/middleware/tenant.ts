import { Request, Response, NextFunction } from 'express';
import { ValidationError } from '../utils/errors';

export const tenantMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    // Le merchantId vient du JWT (via authMiddleware)
    // ou du header pour les routes publiques
    const merchantId =
      (req as any).user?.merchantId || (req.headers['x-merchant-id'] as string);

    if (!merchantId && !isPublicRoute(req.path)) {
      throw new ValidationError('Merchant ID required');
    }

    (req as any).merchantId = merchantId;
    next();
  } catch (error) {
    if (error instanceof ValidationError) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    } else {
      next(error);
    }
  }
};

// Routes publiques (pas besoin de merchantId)
const publicRoutes = ['/api/health', '/api/auth/register', '/api/auth/login'];

const isPublicRoute = (path: string): boolean => {
  return publicRoutes.some((route) => path.startsWith(route));
};