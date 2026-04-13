const AppError = require('../../shared/errors/AppError');
const userRepository = require('../users/user.repository');
const followRepository = require('./follow.repository');
const { validateFollowPayload } = require('./follow.validators');

async function createFollow(payload, authenticatedUserId) {
  validateFollowPayload(payload);

  const followerId = Number(authenticatedUserId);
  const followeeId = Number(payload.followeeId);

  if (followerId === followeeId) {
    throw new AppError('Users cannot follow themselves', 400);
  }

  const follower = await userRepository.findUserById(followerId);
  if (!follower) {
    throw new AppError('Follower user not found', 404);
  }

  const followee = await userRepository.findUserById(followeeId);
  if (!followee) {
    throw new AppError('Followee user not found', 404);
  }

  const existingFollow = await followRepository.findFollow({
    followerId,
    followeeId,
  });

  if (existingFollow) {
    throw new AppError('Follow relationship already exists', 409);
  }

  const follow = await followRepository.createFollow({
    followerId,
    followeeId,
  });

  return mapFollow(follow);
}

async function deleteFollow(payload, authenticatedUserId) {
  validateFollowPayload(payload);

  const deleted = await followRepository.deleteFollow({
    followerId: Number(authenticatedUserId),
    followeeId: Number(payload.followeeId),
  });

  if (!deleted) {
    throw new AppError('Follow relationship not found', 404);
  }

  return mapFollow(deleted);
}

async function getFollowersByUserId(userId) {
  const parsedUserId = Number(userId);

  if (!Number.isInteger(parsedUserId) || parsedUserId <= 0) {
    throw new AppError('userId must be a positive integer', 400);
  }

  const user = await userRepository.findUserById(parsedUserId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const followers = await followRepository.findFollowersByUserId(parsedUserId);

  return followers.map((row) => ({
    followerId: Number(row.follower_id),
    username: row.username,
    followedAt: row.created_at,
  }));
}

async function getFolloweesByUserId(userId) {
  const parsedUserId = Number(userId);

  if (!Number.isInteger(parsedUserId) || parsedUserId <= 0) {
    throw new AppError('userId must be a positive integer', 400);
  }

  const user = await userRepository.findUserById(parsedUserId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const followees = await followRepository.findFolloweesByUserId(parsedUserId);

  return followees.map((row) => ({
    followeeId: Number(row.followee_id),
    username: row.username,
    followedAt: row.created_at,
  }));
}

function mapFollow(follow) {
  return {
    followerId: Number(follow.follower_id),
    followeeId: Number(follow.followee_id),
    createdAt: follow.created_at,
  };
}

module.exports = {
  createFollow,
  deleteFollow,
  getFollowersByUserId,
  getFolloweesByUserId,
};