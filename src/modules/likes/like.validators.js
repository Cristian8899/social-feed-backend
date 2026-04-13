const AppError = require('../../shared/errors/AppError');

function validateLikePayload(payload) {
  const { postId } = payload;

  if (!Number.isInteger(postId) || postId <= 0) {
    throw new AppError('postId must be a positive integer', 400);
  }
}

module.exports = {
  validateLikePayload,
};