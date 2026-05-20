import getRedisClient from './redisClient';

export const getRedisStatus = async () => {
  const redis = getRedisClient();
  if (!redis) {
    return { available: false };
  }

  try {
    const ping = await redis.ping();
    // Count login attempt keys (limited sample)
    const keys = await redis.keys('login:attempts:*');
    const sample = keys.slice(0, 20);
    const ttls = await Promise.all(sample.map((k) => redis.ttl(k)));
    const avgTtl = ttls.length ? Math.round(ttls.reduce((a, b) => a + b, 0) / ttls.length) : 0;

    return {
      available: true,
      ping,
      keyCount: keys.length,
      sampleKeys: sample.length,
      avgTtl,
    };
  } catch (err) {
    return { available: false, error: (err as any)?.message || String(err) };
  }
};

export default getRedisStatus;
