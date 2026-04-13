const pool = require('../../infrastructure/db/postgres');

async function createFeedItems(items, client = pool) {
  if (!items.length) return [];

  const values = [];
  const placeholders = items.map((item, index) => {
    const offset = index * 3;
    values.push(item.userId, item.postId, item.authorId);
    return `($${offset + 1}, $${offset + 2}, $${offset + 3})`;
  });

  const query = `
    INSERT INTO feed_items (user_id, post_id, author_id)
    VALUES ${placeholders.join(', ')}
    ON CONFLICT (user_id, post_id) DO NOTHING
    RETURNING id, user_id, post_id, author_id, created_at
  `;

  const { rows } = await client.query(query, values);
  return rows;
}

async function findFeedByUserIdPaginated({ userId, limit, cursor }, client = pool) {
  const values = [userId];
  let cursorClause = '';

  if (cursor) {
    values.push(cursor.createdAt, cursor.id);
    cursorClause = `
      AND (
        fi.created_at < $2
        OR (fi.created_at = $2 AND fi.id < $3)
      )
    `;
  }

  const limitParamIndex = values.length + 1;
  values.push(limit + 1);

  const query = `
    SELECT
      fi.id,
      fi.user_id,
      fi.post_id,
      fi.author_id,
      fi.created_at AS feed_created_at,
      p.content,
      p.created_at AS post_created_at,
      u.username AS author_username
    FROM feed_items fi
    JOIN posts p ON p.id = fi.post_id
    JOIN users u ON u.id = fi.author_id
    WHERE fi.user_id = $1
      ${cursorClause}
    ORDER BY fi.created_at DESC, fi.id DESC
    LIMIT $${limitParamIndex}
  `;

  const { rows } = await client.query(query, values);
  return rows;
}

module.exports = {
  createFeedItems,
  findFeedByUserIdPaginated,
};