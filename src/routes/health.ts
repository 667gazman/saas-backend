import { Router, Request, Response } from 'express';
import { prisma } from '../prisma/client';
import getRedisClient from '../utils/redisClient';

const router = Router();

/**
 * Liveness: Is the process running?
 */
router.get('/live', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

/**
 * Startup: Has the app finished initializing?
 */
router.get('/startup', (req: Request, res: Response) => {
  res.status(200).json({ 
    status: 'ok', 
    uptime: process.uptime(),
    timestamp: new Date().toISOString() 
  });
});

/**
 * Readiness: Are dependencies OK?
 */
router.get('/ready', async (req: Request, res: Response) => {
  const checks: Record<string, any> = {
    database: 'down',
    redis: 'down',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  };

  let isHealthy = true;

  // DB Check
  try {
    await prisma.$queryRaw`SELECT 1`;
    checks.database = 'ok';
  } catch (err) {
    checks.database = 'error';
    isHealthy = false;
  }

  // Redis Check
  try {
    const redis = getRedisClient();
    if (redis && redis.isOpen) {
      await redis.ping();
      checks.redis = 'ok';
    } else {
      checks.redis = 'disconnected';
      // Redis can be optional for some services, but here we mark as degraded
      isHealthy = false; 
    }
  } catch (err) {
    checks.redis = 'error';
    isHealthy = false;
  }

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'ok' : 'degraded',
    details: checks
  });
});

export default router;