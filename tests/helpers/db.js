const pool = require('../../src/infrastructure/db/postgres');
const redis = require('../../src/infrastructure/redis/redisClient');

async function cleanDatabase() {
  await pool.query(`
    TRUNCATE TABLE
      feed_items,
      likes,
      posts,
      follows,
      users
    RESTART IDENTITY CASCADE
  `);

  const keys = await redis.keys('*');
  if (keys.length > 0) {
    await redis.del(...keys);
  }
}

module.exports = {
  cleanDatabase,
};