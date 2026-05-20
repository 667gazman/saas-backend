import { Router } from 'express';
import { orderController } from '../controllers/OrderController';
import { authMiddleware } from '../middleware/auth';
import { validateRequest, validateQuery } from '../middleware/validation';
import { CreateOrderSchema, ListOrdersQuerySchema } from '../validationSchemas';

const router = Router();

/**
 * All order routes require authentication
 */
router.use(authMiddleware);

/**
 * POST /api/orders
 * Create a new order
 * @header Authorization: Bearer <token>
 * @body {clientName, clientPhone, clientAddress, clientNotes?, paymentMethod, items[]}
 */
router.post(
  '/',
  validateRequest(CreateOrderSchema),
  (req, res, next) => orderController.createOrder(req, res, next)
);

/**
 * GET /api/orders
 * List orders with pagination and filters
 * @header Authorization: Bearer <token>
 * @query {page?, limit?, status?}
 */
router.get(
  '/',
  validateQuery(ListOrdersQuerySchema),
  (req, res, next) => orderController.listOrders(req, res, next)
);

/**
 * GET /api/orders/:id
 * Get order by ID
 * @header Authorization: Bearer <token>
 * @param {id} - Order ID
 */
router.get(
  '/:id',
  (req, res, next) => orderController.getOrder(req, res, next)
);

/**
 * PATCH /api/orders/:id/status
 * Update order status
 * @header Authorization: Bearer <token>
 * @param {id} - Order ID
 * @body {status}
 */
router.patch(
  '/:id/status',
  (req, res, next) => orderController.updateOrderStatus(req, res, next)
);

/**
 * DELETE /api/orders/:id
 * Cancel order
 * @header Authorization: Bearer <token>
 * @param {id} - Order ID
 */
router.delete(
  '/:id',
  (req, res, next) => orderController.deleteOrder(req, res, next)
);

export default router;