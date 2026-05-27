import { createClient, RedisClientType } from 'redis';
import { env } from '../env';

let client: RedisClientType | null = null;

export const getRedisClient = (): RedisClientType | null => {
  if (client) return client;

  // Don't attempt to connect to Redis during tests to avoid open handles
  if (process.env.NODE_ENV === 'test' || env.NODE_ENV === 'test') {
    return null;
  }

  const url = env.REDIS_URL || 'redis://127.0.0.1:6379';
  const password = env.REDIS_PASSWORD;

  try {
    client = createClient({ 
      url,
      password: password || undefined
    }) as RedisClientType;

    client.on('error', (err) => {
      // eslint-disable-next-line no-console
      console.warn('Redis client error', (err as any)?.message || err);
    });
    // Connect but do not await here to avoid blocking imports; tests will work with fallback
    client.connect().catch((err) => {
      // eslint-disable-next-line no-console
      console.warn('Redis connect failed', (err as any)?.message || err);
    });
    return client;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('Redis init failed', (err as any)?.message || err);
    client = null;
    return null;
  }
};

export default getRedisClient;
