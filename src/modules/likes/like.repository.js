const pool = require('../../infrastructure/db/postgres');

async function createLike({ userId, postId }, client = pool) {
  const query = `
    INSERT INTO likes (user_id, post_id)
    VALUES ($1, $2)
    RETURNING user_id, post_id, created_at
  `;

  try {
    const { rows } = await client.query(query, [userId, postId]);
    return rows[0];
  } catch (error) {
    if (error.code === '23505') {
      throw new Error('Post already liked by this user');
    }

    if (error.code === '23503') {
      throw new Error('User or post does not exist');
    }

    throw error;
  }
}

async function deleteLike({ userId, postId }, client = pool) {
  const query = `
    DELETE FROM likes
    WHERE user_id = $1 AND post_id = $2
    RETURNING user_id, post_id, created_at
  `;

  const { rows } = await client.query(query, [userId, postId]);
  return rows[0] || null;
}

async function findLike({ userId, postId }, client = pool) {
  const query = `
    SELECT user_id, post_id, created_at
    FROM likes
    WHERE user_id = $1 AND post_id = $2
  `;

  const { rows } = await client.query(query, [userId, postId]);
  return rows[0] || null;
}

async function countLikesByPostId(postId, client = pool) {
  const query = `
    SELECT COUNT(*)::int AS count
    FROM likes
    WHERE post_id = $1
  `;

  const { rows } = await client.query(query, [postId]);
  return rows[0].count;
}

module.exports = {
  createLike,
  deleteLike,
  findLike,
  countLikesByPostId,
};