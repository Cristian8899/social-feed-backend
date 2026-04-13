const AppError = require('../../shared/errors/AppError');

function validateCreateUser(payload) {
  const { username } = payload;

  if (!username || typeof username !== 'string') {
    throw new AppError('username is required and must be a string', 400);
  }

  const normalizedUsername = username.trim();

  if (normalizedUsername.length < 3 || normalizedUsername.length > 30) {
    throw new AppError('username must be between 3 and 30 characters', 400);
  }

  if (!/^[a-zA-Z0-9_]+$/.test(normalizedUsername)) {
    throw new AppError(
      'username may contain only letters, numbers and underscores',
      400
    );
  }
}

module.exports = {
  validateCreateUser,
};