const AppError = require('../../shared/errors/AppError');

function validateCreatePost(payload) {
  const { content } = payload;

  if (!content || typeof content !== 'string') {
    throw new AppError('content is required and must be a string', 400);
  }

  const normalizedContent = content.trim();

  if (normalizedContent.length === 0) {
    throw new AppError('content must not be empty', 400);
  }

  if (normalizedContent.length > 280) {
    throw new AppError('content must be at most 280 characters', 400);
  }
}

module.exports = {
  validateCreatePost,
};