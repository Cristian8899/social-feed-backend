const redis = require('../../infrastructure/redis/redisClient');
const { buildProfilePostsKey } = require('../../infrastructure/redis/cacheKeys');

const PROFILE_POSTS_CACHE_TTL_SECONDS = 60;

async function getCachedProfilePosts({ userId, cursor = 'first', limit = 20 }) {
  const key = buildProfilePostsKey(userId, cursor, limit);
  const value = await redis.get(key);

  if (!value) {
    return null;
  }

  return JSON.parse(value);
}

async function cacheProfilePosts({ userId, cursor = 'first', limit = 20, data }) {
  const key = buildProfilePostsKey(userId, cursor, limit);

  await redis.set(
    key,
    JSON.stringify(data),
    'EX',
    PROFILE_POSTS_CACHE_TTL_SECONDS
  );
}

async function invalidateProfilePostsCacheForUser(userId) {
  const keys = await redis.keys(`profile:user:${userId}:*`);

  if (keys.length > 0) {
    await redis.del(...keys);
  }
}

module.exports = {
  PROFILE_POSTS_CACHE_TTL_SECONDS,
  getCachedProfilePosts,
  cacheProfilePosts,
  invalidateProfilePostsCacheForUser,
};