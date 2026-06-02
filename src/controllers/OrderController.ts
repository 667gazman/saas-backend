import { Request, Response, NextFunction } from 'express';
import { orderService } from '../services/orderService';
import { ZodError } from 'zod';
import { CreateOrderSchema, ListOrdersQuerySchema } from '../validationSchemas';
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
    // Utilisation du typage étendu de Request
    const merchantId = req.merchantId;
    const userId = req.userId; // Nécessaire pour l'audit trail

    if (!merchantId || !userId) {
      res.status(401).json({
        success: false,
        message: 'Unauthorized',
        code: 'AUTH_ERROR',
      });
      return;
    }

    try {
      // Valider le corps de la requête
      const validatedBody = CreateOrderSchema.parse(req.body);
      const result = await orderService.createOrder(
        validatedBody,
        merchantId,
        userId);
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
    // Utilisation du typage étendu de Request
    const merchantId = req.merchantId;

    if (!merchantId) {
      res.status(401).json({
        success: false,
        message: 'Unauthorized',
        code: 'AUTH_ERROR',
      });
      return;
    }

    try {
      // Valider les paramètres de requête
      const validatedQuery = ListOrdersQuerySchema.parse(req.query);
      const page = validatedQuery.page;
      const limit = validatedQuery.limit;
      const status = validatedQuery.status;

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
    // Utilisation du typage étendu de Request
    const merchantId = req.merchantId;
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

    try {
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
    // Utilisation du typage étendu de Request
    const merchantId = req.merchantId;
    const userId = req.userId; // Nécessaire pour l'audit trail
    const { id } = req.params;
    const { status } = req.body;

    if (!merchantId || !userId) {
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

    try {
      const result = await orderService.updateOrderStatus(id, status, merchantId, userId);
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
    // Utilisation du typage étendu de Request
    const merchantId = req.merchantId;
    const userId = req.userId; // Nécessaire pour l'audit trail
    const { id } = req.params;

    if (!merchantId || !userId) {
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

    try {
      const result = await orderService.deleteOrder(id, merchantId, userId);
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