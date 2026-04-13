const pool = require('../../infrastructure/db/postgres');

async function createUser({ username, passwordHash }, client = pool) {
  const query = `
    INSERT INTO users (username, password_hash)
    VALUES ($1, $2)
    RETURNING id, username, password_hash, created_at
  `;

  try {
    const { rows } = await client.query(query, [username, passwordHash]);
    return rows[0];
  } catch (error) {
    if (error.code === '23505') {
      throw new Error('Username already exists');
    }
    throw error;
  }
}

async function findUserById(userId, client = pool) {
  const query = `
    SELECT id, username, password_hash, created_at
    FROM users
    WHERE id = $1
  `;

  const { rows } = await client.query(query, [userId]);
  return rows[0] || null;
}

async function findUserByUsername(username, client = pool) {
  const query = `
    SELECT id, username, password_hash, created_at
    FROM users
    WHERE username = $1
  `;

  const { rows } = await client.query(query, [username]);
  return rows[0] || null;
}

async function findAllUsers(client = pool) {
  const query = `
    SELECT id, username, created_at
    FROM users
    ORDER BY id ASC
  `;

  const { rows } = await client.query(query);
  return rows;
}

module.exports = {
  createUser,
  findUserById,
  findUserByUsername,
  findAllUsers,
};