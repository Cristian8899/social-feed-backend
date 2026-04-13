const AppError = require('../../shared/errors/AppError');
const userRepository = require('./user.repository');

async function getUserById(userId) {
  const parsedUserId = Number(userId);

  if (!Number.isInteger(parsedUserId) || parsedUserId <= 0) {
    throw new AppError('userId must be a positive integer', 400);
  }

  const user = await userRepository.findUserById(parsedUserId);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return mapUser(user);
}

async function getAllUsers() {
  const users = await userRepository.findAllUsers();
  return users.map(mapUser);
}

function mapUser(user) {
  return {
    id: Number(user.id),
    username: user.username,
    createdAt: user.created_at,
  };
}

module.exports = {
  getUserById,
  getAllUsers,
};