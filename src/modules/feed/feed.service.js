const AppError = require('../../shared/errors/AppError');
const userRepository = require('../users/user.repository');
const feedRepository = require('./feed.repository');
const feedCache = require('./feed.cache');
const { parsePagination, encodeCursor } = require('./feed.pagination');
const { getLikeCountsForPostIds } = require('../likes/likeCount.service');

async function getFeedByUserId(userId, query = {}) {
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

  const cached = await feedCache.getCachedFeed({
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

  const rows = await feedRepository.findFeedByUserIdPaginated({
    userId: parsedUserId,
    limit,
    cursor,
  });

  const hasMore = rows.length > limit;
  const pageRows = hasMore ? rows.slice(0, limit) : rows;

  const likeCounts = await getLikeCountsForPostIds(pageRows.map((row) => row.post_id));

  const items = pageRows.map((item) => ({
    feedItemId: Number(item.id),
    userId: Number(item.user_id),
    postId: Number(item.post_id),
    authorId: Number(item.author_id),
    authorUsername: item.author_username,
    content: item.content,
    likeCount: likeCounts[item.post_id] || 0,
    createdAt: item.post_created_at,
    feedCreatedAt: item.feed_created_at,
  }));

  const nextCursor = hasMore
    ? encodeCursor({
        createdAt: pageRows[pageRows.length - 1].feed_created_at,
        id: pageRows[pageRows.length - 1].id,
      })
    : null;

  const response = {
    count: items.length,
    items,
    pagination: {
      limit,
      nextCursor,
      hasMore,
    },
  };

  await feedCache.cacheFeed({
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

module.exports = {
  getFeedByUserId,
};