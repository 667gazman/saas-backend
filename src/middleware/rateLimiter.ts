import rateLimit from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import { HTTP_CONFIG } from '../constants';
import getRedisClient from '../utils/redisClient';

const redis = getRedisClient();

export const globalLimiter = rateLimit({
  windowMs: HTTP_CONFIG.GLOBAL_RATE_LIMIT_WINDOW_MS,
  max: HTTP_CONFIG.GLOBAL_RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  store: redis 
    ? new RedisStore({
        // @ts-ignore - Le type sendCommand attend [string, ...string[]] mais redis.sendCommand accepte string[]
        sendCommand: (...args: string[]) => {
          if (!redis.isOpen) return Promise.resolve();
          return redis.sendCommand(args);
        },
      }) 
    : undefined,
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
  store: redis 
    ? new RedisStore({
        // @ts-ignore
        sendCommand: (...args: string[]) => {
          if (!redis.isOpen) return Promise.resolve();
          return redis.sendCommand(args);
        },
      }) 
    : undefined,
  message: {
    success: false,
    message: 'Too many auth requests, please try again later',
    code: 'RATE_LIMIT_AUTH',
  },
});
