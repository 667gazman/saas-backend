import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/errorhandler';
import { tenantMiddleware } from './middleware/tenant';
import { authMiddleware } from './middleware/auth';
import authRoutes from './routes/auth';  // ← AJOUTE CETTE LIGNE

const app: Application = express();

// Middleware globaux
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware tenant
app.use(tenantMiddleware);

// Routes publiques
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// Routes d'authentification
app.use('/api/auth', authRoutes);  // ← AJOUTE CETTE LIGNE

// Routes protégées (nécessitent JWT)
app.use('/api/protected', authMiddleware);

app.get('/api/protected/test', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Protected route works',
    user: (req as any).user,
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Error handler (doit être en dernier)
app.use(errorHandler);

export default app;