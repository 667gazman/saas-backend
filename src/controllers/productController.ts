import { Request, Response, NextFunction } from 'express';
import { productService } from '../services/productService';
import { validateRequest } from '../middleware/validation';
import { validateQuery } from '../middleware/validation';
import {
  CreateProductSchema,
  UpdateProductSchema,
  ListProductsQuerySchema,
} from '../validationSchemas';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors';

/**
 * ProductController - handles product endpoints
 */
export const productController = {
  /**
   * Create product endpoint
   */
  createProduct: async (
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

      const validated = CreateProductSchema.parse(req.body);
      const result = await productService.createProduct(validated, merchantId);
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
   * List products endpoint
   */
  listProducts: async (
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

      const validated = ListProductsQuerySchema.parse(req.query);
      const result = await productService.listProducts(merchantId, {
        category: validated.category,
        search: validated.search,
        page: validated.page,
        limit: validated.limit,
      });

      res.status(200).json(result);
    } catch (error) {
      if (error instanceof ZodError) {
        const message = error.issues[0]?.message || 'Validation error';
        res.status(400).json({
          success: false,
          message,
          code: 'VALIDATION_ERROR',
        });
      } else {
        next(error);
      }
    }
  },

  /**
   * Get single product endpoint
   */
  getProduct: async (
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
          message: 'Product ID required',
          code: 'VALIDATION_ERROR',
        });
        return;
      }

      const result = await productService.getProductById(id, merchantId);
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
   * Update product endpoint
   */
  updateProduct: async (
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
          message: 'Product ID required',
          code: 'VALIDATION_ERROR',
        });
        return;
      }

      const validated = UpdateProductSchema.parse(req.body);
      const result = await productService.updateProduct(id, validated, merchantId);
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
   * Delete product endpoint
   */
  deleteProduct: async (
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
          message: 'Product ID required',
          code: 'VALIDATION_ERROR',
        });
        return;
      }

      const result = await productService.deleteProduct(id, merchantId);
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