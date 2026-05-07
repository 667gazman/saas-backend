import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';
import { authService } from '../services/authservice';
import { ValidationError } from '../utils/errors';

// Validation schemas
const registerSchema = z.object({
  merchantName: z.string().min(2, 'Merchant name required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().min(9, 'Invalid phone number'),
  address: z.string().min(5, 'Address required'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password required'),
});

export const authController = {
  // Register
  register: async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      console.log('📩 Register request received:', req.body);

      // Valider les données
      const validatedData = registerSchema.parse(req.body);

      console.log('✅ Validation passed:', validatedData);

      // Appeler le service
      const result = await authService.register(validatedData);

      res.status(201).json(result);
    } catch (error) {
      console.error('❌ Register error:', error);

      if (error instanceof ZodError) {
        const message = error.issues[0]?.message || 'Validation error';
        res.status(400).json({
          success: false,
          message,
        });
      } else if (error instanceof Error) {
        res.status(400).json({
          success: false,
          message: error.message,
        });
      } else {
        next(error);
      }
    }
  },

  // Login
  login: async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      console.log('📩 Login request received:', req.body);

      // Valider les données
      const validatedData = loginSchema.parse(req.body);

      console.log('✅ Login validation passed');

      // Appeler le service
      const result = await authService.login(validatedData);

      res.status(200).json(result);
    } catch (error) {
      console.error('❌ Login error:', error);

      if (error instanceof ZodError) {
        const message = error.issues[0]?.message || 'Validation error';
        res.status(400).json({
          success: false,
          message,
        });
      } else if (error instanceof Error) {
        res.status(401).json({
          success: false,
          message: error.message,
        });
      } else {
        next(error);
      }
    }
  },

  // Get current user
  getCurrentUser: async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = (req as any).userId;
      const merchantId = (req as any).merchantId;

      console.log('👤 Get user request:', { userId, merchantId });

      if (!userId || !merchantId) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
        return;
      }

      const result = await authService.getCurrentUser(userId, merchantId);

      res.status(200).json(result);
    } catch (error) {
      console.error('❌ Get user error:', error);

      if (error instanceof Error) {
        res.status(400).json({
          success: false,
          message: error.message,
        });
      } else {
        next(error);
      }
    }
  },
};