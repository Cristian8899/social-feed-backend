const AppError = require('../../shared/errors/AppError');
const { publishEvent } = require('../../infrastructure/kafka/producer');
const { TOPICS } = require('../../infrastructure/kafka/topics');
const userRepository = require('../users/user.repository');
const postRepository = require('./post.repository');
const { validateCreatePost } = require('./post.validators');
const { parsePagination, encodeCursor } = require('../feed/feed.pagination');
const { getLikeCount, getLikeCountsForPostIds } = require('../likes/likeCount.service');
const postCache = require('./post.cache');

async function createPost(payload, authenticatedUserId) {
  validateCreatePost(payload);

  const user = await userRepository.findUserById(authenticatedUserId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const post = await postRepository.createPost({
    userId: authenticatedUserId,
    content: payload.content.trim(),
  });

  await postCache.invalidateProfilePostsCacheForUser(authenticatedUserId);

  const result = await mapPostWithLikeCount(post);

  await publishEvent({
    topic: TOPICS.POST_CREATED,
    key: post.user_id,
    value: {
      postId: post.id,
      authorId: post.user_id,
      createdAt: post.created_at,
    },
  });

  return result;
}

async function getPostById(postId) {
  const parsedPostId = Number(postId);

  if (!Number.isInteger(parsedPostId) || parsedPostId <= 0) {
    throw new AppError('postId must be a positive integer', 400);
  }

  const post = await postRepository.findPostById(parsedPostId);

  if (!post) {
    throw new AppError('Post not found', 404);
  }

  return mapPostWithLikeCount(post);
}

async function getPostsByUserId(userId, query = {}) {
  const parsedUserId = Number(userId);

  if (!Number.isInteger(parsedUserId) || parsedUserId <= 0) {
    throw new AppError('userId must be a positive integer', 400);
  }

  const user = await userRepository.findUserById(parsedUserId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const { limit, cursor } = parsePagination(query);
  const cacheCursorKey = query.cursor || 'first';

  const cached = await postCache.getCachedProfilePosts({
    userId: parsedUserId,
    cursor: cacheCursorKey,
    limit,
  });

  if (cached) {
    return {
      ...cached,
      cache: {
        hit: true,
      },
    };
  }

  const rows = await postRepository.findPostsByUserIdPaginated({
    userId: parsedUserId,
    limit,
    cursor,
  });

  const hasMore = rows.length > limit;
  const pageRows = hasMore ? rows.slice(0, limit) : rows;

  const likeCounts = await getLikeCountsForPostIds(pageRows.map((row) => row.id));

  const posts = pageRows.map((post) => mapPost(post, likeCounts[post.id] || 0));

  const nextCursor = hasMore
    ? encodeCursor({
        createdAt: pageRows[pageRows.length - 1].created_at,
        id: pageRows[pageRows.length - 1].id,
      })
    : null;

  const response = {
    count: posts.length,
    posts,
    pagination: {
      limit,
      nextCursor,
      hasMore,
    },
  };

  await postCache.cacheProfilePosts({
    userId: parsedUserId,
    cursor: cacheCursorKey,
    limit,
    data: response,
  });

  return {
    ...response,
    cache: {
      hit: false,
    },
  };
}

async function mapPostWithLikeCount(post) {
  const likeCount = await getLikeCount(post.id);
  return mapPost(post, likeCount);
}

function mapPost(post, likeCount = 0) {
  return {
    id: Number(post.id),
    userId: Number(post.user_id),
    content: post.content,
    likeCount,
    createdAt: post.created_at,
  };
}

module.exports = {
  createPost,
  getPostById,
  getPostsByUserId,
};