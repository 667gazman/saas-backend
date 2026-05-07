import { Router } from 'express';
import { authController } from '../controllers/authController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Routes publiques (pas besoin d'authentification)
router.post('/register', authController.register);
router.post('/login', authController.login);

// Routes protégées (besoin d'authentification)
router.get('/me', authMiddleware, authController.getCurrentUser);

export default router;