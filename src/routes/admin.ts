import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import { getRedisStatus } from '../utils/redisMonitor';

const router = Router();

// Protected admin routes
router.get('/redis-status', authMiddleware, async (req: Request, res: Response) => {
  try {
    const status = await getRedisStatus();
    res.json({ success: true, data: status });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to get redis status' });
  }
});

export default router;
