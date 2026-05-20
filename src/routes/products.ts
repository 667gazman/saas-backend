import { Router } from 'express';
import { productController } from '../controllers/productController';
import { authMiddleware } from '../middleware/auth';
import { validateRequest, validateQuery } from '../middleware/validation';
import {
  CreateProductSchema,
  UpdateProductSchema,
  ListProductsQuerySchema,
} from '../validationSchemas';

const router = Router();

/**
 * All product routes require authentication
 */
router.use(authMiddleware);

/**
 * POST /api/products
 * Create a new product
 * @header Authorization: Bearer <token>
 * @body {name, price, description?, image?, category?, stock?}
 */
router.post(
  '/',
  validateRequest(CreateProductSchema),
  (req, res, next) => productController.createProduct(req, res, next)
);

/**
 * GET /api/products
 * List products with pagination and filters
 * @header Authorization: Bearer <token>
 * @query {page?, limit?, category?, search?}
 */
router.get(
  '/',
  validateQuery(ListProductsQuerySchema),
  (req, res, next) => productController.listProducts(req, res, next)
);

/**
 * GET /api/products/:id
 * Get product by ID
 * @header Authorization: Bearer <token>
 * @param {id} - Product ID
 */
router.get(
  '/:id',
  (req, res, next) => productController.getProduct(req, res, next)
);

/**
 * PUT /api/products/:id
 * Update product
 * @header Authorization: Bearer <token>
 * @param {id} - Product ID
 * @body {name?, price?, description?, image?, category?, stock?}
 */
router.put(
  '/:id',
  validateRequest(UpdateProductSchema),
  (req, res, next) => productController.updateProduct(req, res, next)
);

/**
 * DELETE /api/products/:id
 * Delete product
 * @header Authorization: Bearer <token>
 * @param {id} - Product ID
 */
router.delete(
  '/:id',
  (req, res, next) => productController.deleteProduct(req, res, next)
);

export default router;