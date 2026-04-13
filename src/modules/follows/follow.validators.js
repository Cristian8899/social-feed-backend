const AppError = require('../../shared/errors/AppError');

function validateFollowPayload(payload) {
  const { followeeId } = payload;

  if (!Number.isInteger(followeeId) || followeeId <= 0) {
    throw new AppError('followeeId must be a positive integer', 400);
  }
}

module.exports = {
  validateFollowPayload,
};