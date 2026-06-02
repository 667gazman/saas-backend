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
    // Utilisation du typage étendu de Request
    const merchantId = req.merchantId;
    const userId = req.userId;

    if (!merchantId) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized',
          code: 'AUTH_ERROR',
        });
        return;
      }

    if (!userId) { // userId est maintenant obligatoire pour logActivity
      res.status(401).json({
        success: false,
        message: 'Authentication required',
        code: 'AUTH_ERROR',
      });
      return;
    }

    try {
      const validated = CreateProductSchema.parse(req.body);
      const result = await productService.createProduct(validated, merchantId, userId);
      res.status(201).json(result);
    } catch (error) {
      next(error); // La gestion d'erreur centralisée prendra le relais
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
      const validated = ListProductsQuerySchema.parse(req.query);
      const result = await productService.listProducts(merchantId, {
        category: validated.category,
        search: validated.search,
        page: validated.page,
        limit: validated.limit,
      });

      res.status(200).json(result);
    } catch (error) {
      next(error); // La gestion d'erreur centralisée prendra le relais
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
        message: 'Product ID required',
        code: 'VALIDATION_ERROR',
      });
      return;
    }

    try {
      const result = await productService.getProductById(id, merchantId);
      res.status(200).json(result);
    } catch (error) {
      next(error); // La gestion d'erreur centralisée prendra le relais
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
    // Utilisation du typage étendu de Request
    const merchantId = req.merchantId;
    const userId = req.userId;
    const { id } = req.params;

    if (!merchantId) {
      res.status(401).json({
        success: false,
        message: 'Unauthorized',
        code: 'AUTH_ERROR',
      });
      return;
    }

    if (!userId) { // userId est maintenant obligatoire pour logActivity
      res.status(401).json({
        success: false,
        message: 'Authentication required',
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

    try {
      const validated = UpdateProductSchema.parse(req.body);
      const result = await productService.updateProduct(id, validated, merchantId, userId);
      res.status(200).json(result);
    } catch (error) {
      next(error); // La gestion d'erreur centralisée prendra le relais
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
    // Utilisation du typage étendu de Request
    const merchantId = req.merchantId;
    const userId = req.userId;
    const { id } = req.params;

    if (!merchantId) {
      res.status(401).json({
        success: false,
        message: 'Unauthorized',
        code: 'AUTH_ERROR',
      });
      return;
    }

    if (!userId) { // userId est maintenant obligatoire pour logActivity
      res.status(401).json({
        success: false,
        message: 'Authentication required',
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

    try {
      const result = await productService.deleteProduct(id, merchantId, userId);
      res.status(200).json(result);
    } catch (error) {
      next(error); // La gestion d'erreur centralisée prendra le relais
    }
  },
};