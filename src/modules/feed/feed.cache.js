const redis = require('../../infrastructure/redis/redisClient');
const { buildFeedKey } = require('../../infrastructure/redis/cacheKeys');

const FEED_CACHE_TTL_SECONDS = 60;

async function getCachedFeed({ userId, cursor = 'first', limit = 20 }) {
  const key = buildFeedKey(userId, cursor, limit);
  const value = await redis.get(key);

  if (!value) {
    return null;
  }

  return JSON.parse(value);
}

async function cacheFeed({ userId, cursor = 'first', limit = 20, data }) {
  const key = buildFeedKey(userId, cursor, limit);

  await redis.set(
    key,
    JSON.stringify(data),
    'EX',
    FEED_CACHE_TTL_SECONDS
  );
}

async function invalidateFeedCacheForUser(userId) {
  const keys = await redis.keys(`feed:user:${userId}:*`);

  if (keys.length > 0) {
    await redis.del(...keys);
  }
}

async function invalidateFeedCacheForUsers(userIds) {
  if (!userIds.length) return;

  for (const userId of userIds) {
    await invalidateFeedCacheForUser(userId);
  }
}

module.exports = {
  FEED_CACHE_TTL_SECONDS,
  getCachedFeed,
  cacheFeed,
  invalidateFeedCacheForUser,
  invalidateFeedCacheForUsers,
};