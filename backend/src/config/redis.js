import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const isTls = redisUrl.startsWith('rediss://');

export const redis = new Redis(redisUrl, {
  maxRetriesPerRequest: 3,
  lazyConnect: true,
  ...(isTls ? { tls: { rejectUnauthorized: false } } : {}),
});

redis.on('connect', () => {
  console.log('[Redis] Connected successfully');
});

redis.on('error', (err) => {
  console.warn('[Redis] Connection warning (falling back gracefully):', err.message);
});

export async function getCache(key) {
  try {
    if (redis.status !== 'ready') return null;
    const raw = await redis.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function setCache(key, data, ttlSeconds = 60) {
  try {
    if (redis.status !== 'ready') return;
    await redis.set(key, JSON.stringify(data), 'EX', ttlSeconds);
  } catch {}
}

export async function invalidateUserCache(userId) {
  try {
    if (redis.status !== 'ready') return;
    const keys = await redis.keys(`cache:user:${userId}:*`);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch {}
}

export async function blacklistAccessToken(jti, ttlSeconds) {
  try {
    if (redis.status !== 'ready' || ttlSeconds <= 0) return;
    await redis.set(`blacklist:jwt:${jti}`, '1', 'EX', ttlSeconds);
  } catch {}
}

export async function isAccessTokenBlacklisted(jti) {
  try {
    if (redis.status !== 'ready') return false;
    const exists = await redis.exists(`blacklist:jwt:${jti}`);
    return exists === 1;
  } catch {
    return false;
  }
}
