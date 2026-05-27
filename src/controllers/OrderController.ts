import { Request, Response, NextFunction } from 'express';
import { orderService } from '../services/orderService';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors';

/**
 * OrderController - handles order endpoints
 */
export const orderController = {
  /**
   * Create order endpoint
   */
  createOrder: async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const merchantId = (req as any).merchantId;

      if (!merchantId) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized',
          code: 'AUTH_ERROR',
        });
        return;
      }

      const result = await orderService.createOrder(req.body, merchantId);
      res.status(201).json(result);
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

  /**
   * List orders endpoint
   */
  listOrders: async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const merchantId = (req as any).merchantId;

      if (!merchantId) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized',
          code: 'AUTH_ERROR',
        });
        return;
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const status = req.query.status as string | undefined;

      const result = await orderService.listOrders(merchantId, {
        page,
        limit,
        status,
      });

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

  /**
   * Get single order endpoint
   */
  getOrder: async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const merchantId = (req as any).merchantId;
      const { id } = req.params;

      if (!merchantId) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized',
          code: 'AUTH_ERROR',
        });
        return;
      }

      if (!id) {
        res.status(400).json({
          success: false,
          message: 'Order ID required',
          code: 'VALIDATION_ERROR',
        });
        return;
      }

      const result = await orderService.getOrderById(id, merchantId);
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

  /**
   * Update order status endpoint
   */
  updateOrderStatus: async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const merchantId = (req as any).merchantId;
      const { id } = req.params;
      const { status } = req.body;

      if (!merchantId) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized',
          code: 'AUTH_ERROR',
        });
        return;
      }

      if (!id || !status) {
        res.status(400).json({
          success: false,
          message: 'Order ID and status required',
          code: 'VALIDATION_ERROR',
        });
        return;
      }

      const result = await orderService.updateOrderStatus(id, status, merchantId);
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

  /**
   * Delete order endpoint
   */
  deleteOrder: async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const merchantId = (req as any).merchantId;
      const { id } = req.params;

      if (!merchantId) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized',
          code: 'AUTH_ERROR',
        });
        return;
      }

      if (!id) {
        res.status(400).json({
          success: false,
          message: 'Order ID required',
          code: 'VALIDATION_ERROR',
        });
        return;
      }

      const result = await orderService.deleteOrder(id, merchantId);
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