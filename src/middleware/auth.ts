import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { AuthError } from '../utils/errors';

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
    (req as any).userId = payload.userId;
    (req as any).merchantId = payload.merchantId;
    (req as any).user = {
      id: payload.userId,
      email: payload.email,
      merchantId: payload.merchantId,
    };

    next();
  } catch (error) {
    if (error instanceof AuthError) {
      res.status(401).json({
        success: false,
        message: error.message,
      });
    } else {
      res.status(401).json({
        success: false,
        message: 'Invalid token',
      });
    }
  }
};