const likeRepository = require('./like.repository');
const { getCachedLikeCount, cacheLikeCount } = require('./like.cache');

async function getLikeCount(postId) {
  const cached = await getCachedLikeCount(postId);

  if (cached !== null) {
    return cached;
  }

  const count = await likeRepository.countLikesByPostId(postId);
  await cacheLikeCount(postId, count);

  return count;
}

async function getLikeCountsForPostIds(postIds) {
  const uniquePostIds = [...new Set(postIds)];
  const result = {};

  for (const postId of uniquePostIds) {
    result[postId] = await getLikeCount(postId);
  }

  return result;
}

module.exports = {
  getLikeCount,
  getLikeCountsForPostIds,
};