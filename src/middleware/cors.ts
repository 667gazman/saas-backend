import { Request, Response, NextFunction } from 'express';
import { SECURITY_HEADERS, HTTP_CONFIG } from '../constants';

/**
 * Security middleware: CORS + Security Headers
 * Should be applied after express.json() and before routes
 */
export const securityMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Security headers
  Object.entries(SECURITY_HEADERS).forEach(([key, value]) => {
    res.setHeader(key, value as string | number | readonly string[]);
  });

  // Note: CORS preflight is handled by the `cors` middleware configured in app.ts

  next();
};

export default securityMiddleware;