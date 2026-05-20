import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { globalLimiter, authLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorhandler';
import { tenantMiddleware } from './middleware/tenant';
import { authMiddleware } from './middleware/auth';
import { securityMiddleware } from './middleware/cors';
import authRoutes from './routes/auth';
import productRoutes from './routes/products';
import orderRoutes from './routes/orders';
import adminRoutes from './routes/admin';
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

// Tenant middleware
app.use(tenantMiddleware);

// ==========================================
// ROUTES PUBLIQUES
// ==========================================

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// ==========================================
// ROUTES AVEC AUTHENTIFICATION
// ==========================================

// Auth routes (login, register, etc) with stricter rate limiting
app.use('/api/auth', authLimiter, authRoutes);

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

app.use(errorHandler);

export default app;