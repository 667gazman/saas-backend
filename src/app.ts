import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import * as Sentry from '@sentry/node';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './swagger';
import { globalLimiter, authLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorhandler';
import { tenantMiddleware, tenantGuardMiddleware } from './middleware/tenantGuard';
import { authMiddleware, loginRateLimitMiddleware } from './middleware/auth';
import { securityMiddleware } from './middleware/cors';
import authRoutes from './routes/auth';
import productRoutes from './routes/products';
import orderRoutes from './routes/orders';
import adminRoutes from './routes/admin';
import { performanceMonitorMiddleware } from './middleware/performance';
import healthRoutes from './routes/health';
import { HTTP_CONFIG } from './constants';

const app: Application = express();

// ==========================================
// MIDDLEWARE GLOBAUX
// ==========================================

// SECURITY MIDDLEWARES
// Use helmet for standard security headers
app.use(helmet());

// Configure CORS to allowed origins from config
app.use(
  cors({
    origin: HTTP_CONFIG.ALLOWED_ORIGINS,
    credentials: true,
  })
);

// Global rate limiter
app.use(globalLimiter);

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Security headers
app.use(securityMiddleware);

// Performance monitoring middleware
app.use(performanceMonitorMiddleware);

// Basic tenant extraction for all routes
app.use(tenantMiddleware);

// ==========================================
// ROUTES PUBLIQUES
// ==========================================

// Swagger Docs
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health check
app.use('/api/health', healthRoutes);

// ==========================================
// ROUTES AVEC AUTHENTIFICATION
// ==========================================

// Auth routes (login, register, etc) with stricter rate limiting
app.use('/api/auth', loginRateLimitMiddleware, authRoutes); // Utilise le middleware de rate limiting spécifique

// Product routes (require auth)
app.use('/api/products', productRoutes);

// Order routes (require auth)
app.use('/api/orders', orderRoutes);

// Admin routes
app.use('/api/admin', adminRoutes);

// Protected test route
app.get('/api/protected/test', authMiddleware, (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Protected route works',
    user: req.user,
  });
});

// ==========================================
// 404 HANDLER
// ==========================================

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path,
    method: req.method,
  });
});

// ==========================================
// ERROR HANDLER (DOIT ÊTRE EN DERNIER)
// ==========================================

Sentry.setupExpressErrorHandler(app);

app.use(errorHandler);

export default app;