import { Router } from 'express';
import { authController } from '../controllers/authController';
import { validateRequest } from '../middleware/validation';
import { authMiddleware, loginRateLimitMiddleware } from '../middleware/auth';
import { RegisterSchema, LoginSchema } from '../validationSchemas';

const router = Router();

/**
 * POST /api/auth/register
 * Register a new merchant
 */
router.post(
  '/register',
  validateRequest(RegisterSchema),
  (req, res, next) => {
    authController.register(req, res, next).catch(next);
  }
);

/**
 * POST /api/auth/login
 * Login merchant
 */
router.post(
  '/login',
  loginRateLimitMiddleware,
  validateRequest(LoginSchema),
  (req, res, next) => {
    authController.login(req, res, next).catch(next);
  }
);

/**
 * GET /api/auth/me
 * Get current user info (requires auth)
 */
router.get('/me', authMiddleware, (req, res, next) => {
  authController.getCurrentUser(req, res, next).catch(next);
});

export default router;

/**
 * Reset login attempts for an email
 */
