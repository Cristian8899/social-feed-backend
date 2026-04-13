const pool = require('../../infrastructure/db/postgres');

async function createFollow({ followerId, followeeId }, client = pool) {
  const query = `
    INSERT INTO follows (follower_id, followee_id)
    VALUES ($1, $2)
    RETURNING follower_id, followee_id, created_at
  `;

  try {
    const { rows } = await client.query(query, [followerId, followeeId]);
    return rows[0];
  } catch (error) {
    if (error.code === '23505') {
      throw new Error('Follow relationship already exists');
    }

    if (error.code === '23503') {
      throw new Error('Follower or followee does not exist');
    }

    throw error;
  }
}

async function deleteFollow({ followerId, followeeId }, client = pool) {
  const query = `
    DELETE FROM follows
    WHERE follower_id = $1 AND followee_id = $2
    RETURNING follower_id, followee_id, created_at
  `;

  const { rows } = await client.query(query, [followerId, followeeId]);
  return rows[0] || null;
}

async function findFollow({ followerId, followeeId }, client = pool) {
  const query = `
    SELECT follower_id, followee_id, created_at
    FROM follows
    WHERE follower_id = $1 AND followee_id = $2
  `;

  const { rows } = await client.query(query, [followerId, followeeId]);
  return rows[0] || null;
}

async function findFollowersByUserId(userId, client = pool) {
  const query = `
    SELECT
      f.follower_id,
      u.username,
      f.created_at
    FROM follows f
    JOIN users u ON u.id = f.follower_id
    WHERE f.followee_id = $1
    ORDER BY f.created_at DESC, f.follower_id DESC
  `;

  const { rows } = await client.query(query, [userId]);
  return rows;
}

async function findFolloweesByUserId(userId, client = pool) {
  const query = `
    SELECT
      f.followee_id,
      u.username,
      f.created_at
    FROM follows f
    JOIN users u ON u.id = f.followee_id
    WHERE f.follower_id = $1
    ORDER BY f.created_at DESC, f.followee_id DESC
  `;

  const { rows } = await client.query(query, [userId]);
  return rows;
}

module.exports = {
  createFollow,
  deleteFollow,
  findFollow,
  findFollowersByUserId,
  findFolloweesByUserId,
};