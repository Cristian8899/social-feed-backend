const pool = require('../../infrastructure/db/postgres');

async function createPost({ userId, content }, client = pool) {
  const query = `
    INSERT INTO posts (user_id, content)
    VALUES ($1, $2)
    RETURNING id, user_id, content, created_at
  `;

  const { rows } = await client.query(query, [userId, content]);
  return rows[0];
}

async function findPostById(postId, client = pool) {
  const query = `
    SELECT id, user_id, content, created_at
    FROM posts
    WHERE id = $1
  `;

  const { rows } = await client.query(query, [postId]);
  return rows[0] || null;
}

async function findPostsByUserIdPaginated({ userId, limit, cursor }, client = pool) {
  const values = [userId];
  let cursorClause = '';

  if (cursor) {
    values.push(cursor.createdAt, cursor.id);
    cursorClause = `
      AND (
        created_at < $2
        OR (created_at = $2 AND id < $3)
      )
    `;
  }

  const limitParamIndex = values.length + 1;
  values.push(limit + 1);

  const query = `
    SELECT id, user_id, content, created_at
    FROM posts
    WHERE user_id = $1
      ${cursorClause}
    ORDER BY created_at DESC, id DESC
    LIMIT $${limitParamIndex}
  `;

  const { rows } = await client.query(query, values);
  return rows;
}

module.exports = {
  createPost,
  findPostById,
  findPostsByUserIdPaginated,
};