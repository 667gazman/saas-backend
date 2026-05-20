import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/authService';
import { validateRequest } from '../middleware/validation';
import { RegisterSchema, LoginSchema } from '../validationSchemas';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors';

/**
 * AuthController - handles auth endpoints
 */
export const authController = {
  /**
   * Register endpoint
   */
  register: async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const validated = RegisterSchema.parse(req.body);
      const result = await authService.register(validated);
      res.status(201).json(result);
    } catch (error) {
      if (error instanceof ZodError) {
        const message = error.issues[0]?.message || 'Validation error';
        res.status(400).json({
          success: false,
          message,
          code: 'VALIDATION_ERROR',
        });
      } else if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
          code: error.code,
        });
      } else {
        next(error);
      }
    }
  },

  /**
   * Login endpoint
   */
  login: async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const validated = LoginSchema.parse(req.body);
      const result = await authService.login(validated);
      res.status(200).json(result);
    } catch (error) {
      if (error instanceof ZodError) {
        const message = error.issues[0]?.message || 'Validation error';
        res.status(400).json({
          success: false,
          message,
          code: 'VALIDATION_ERROR',
        });
      } else if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
          code: error.code,
        });
      } else {
        next(error);
      }
    }
  },

  /**
   * Get current user endpoint
   */
  getCurrentUser: async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = (req as any).userId;
      const merchantId = (req as any).merchantId;

      if (!userId || !merchantId) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized',
          code: 'AUTH_ERROR',
        });
        return;
      }

      const result = await authService.getCurrentUser(userId, merchantId);
      res.status(200).json(result);
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
          code: error.code,
        });
      } else {
        next(error);
      }
    }
  },
};