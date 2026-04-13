const redis = require('../../infrastructure/redis/redisClient');
const { buildPostLikeCountKey } = require('../../infrastructure/redis/cacheKeys');

const LIKE_COUNT_CACHE_TTL_SECONDS = 300;

async function getCachedLikeCount(postId) {
  const key = buildPostLikeCountKey(postId);
  const value = await redis.get(key);

  if (value === null) {
    return null;
  }

  return Number(value);
}

async function cacheLikeCount(postId, count) {
  const key = buildPostLikeCountKey(postId);

  await redis.set(key, String(count), 'EX', LIKE_COUNT_CACHE_TTL_SECONDS);
}

async function invalidateLikeCountCache(postId) {
  const key = buildPostLikeCountKey(postId);
  await redis.del(key);
}

module.exports = {
  LIKE_COUNT_CACHE_TTL_SECONDS,
  getCachedLikeCount,
  cacheLikeCount,
  invalidateLikeCountCache,
};