import rateLimit from 'express-rate-limit';
import { HTTP_CONFIG } from '../constants';

export const globalLimiter = rateLimit({
  windowMs: HTTP_CONFIG.GLOBAL_RATE_LIMIT_WINDOW_MS,
  max: HTTP_CONFIG.GLOBAL_RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests, please try again later',
    code: 'RATE_LIMIT_ERROR',
  },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many auth requests, please try again later',
    code: 'RATE_LIMIT_AUTH',
  },
});
