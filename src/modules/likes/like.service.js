const AppError = require('../../shared/errors/AppError');
const userRepository = require('../users/user.repository');
const postRepository = require('../posts/post.repository');
const { validateLikePayload } = require('./like.validators');
const likeRepository = require('./like.repository');
const { invalidateLikeCountCache } = require('./like.cache');

async function createLike(payload, authenticatedUserId) {
  validateLikePayload(payload);

  const user = await userRepository.findUserById(authenticatedUserId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const post = await postRepository.findPostById(payload.postId);
  if (!post) {
    throw new AppError('Post not found', 404);
  }

  const existingLike = await likeRepository.findLike({
    userId: authenticatedUserId,
    postId: payload.postId,
  });

  if (existingLike) {
    throw new AppError('Post already liked by this user', 409);
  }

  const like = await likeRepository.createLike({
    userId: authenticatedUserId,
    postId: payload.postId,
  });

  await invalidateLikeCountCache(payload.postId);

  return mapLike(like);
}

async function deleteLike(payload, authenticatedUserId) {
  validateLikePayload(payload);

  const deleted = await likeRepository.deleteLike({
    userId: authenticatedUserId,
    postId: payload.postId,
  });

  if (!deleted) {
    throw new AppError('Like not found', 404);
  }

  await invalidateLikeCountCache(payload.postId);

  return mapLike(deleted);
}

function mapLike(like) {
  return {
    userId: Number(like.user_id),
    postId: Number(like.post_id),
    createdAt: like.created_at,
  };
}

module.exports = {
  createLike,
  deleteLike,
};