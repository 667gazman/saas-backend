import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export const performanceMonitorMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const end = process.hrtime.bigint();
    const durationMs = Number(end - start) / 1_000_000;
    
    const logMessage = `Route ${req.method} ${req.originalUrl} took ${durationMs.toFixed(2)}ms`;
    
    if (durationMs > 1000) {
      logger.warn(`SLOW ROUTE ALERT: ${logMessage}`);
    } else {
      logger.info(logMessage);
    }
  });

  next();
};