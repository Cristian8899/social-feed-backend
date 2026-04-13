function buildFeedKey(userId, cursor = 'first', limit = 20) {
  return `feed:user:${userId}:cursor:${cursor}:limit:${limit}`;
}

function buildProfilePostsKey(userId, cursor = 'first', limit = 20) {
  return `profile:user:${userId}:cursor:${cursor}:limit:${limit}`;
}

function buildPostLikeCountKey(postId) {
  return `post:${postId}:like_count`;
}

module.exports = {
  buildFeedKey,
  buildProfilePostsKey,
  buildPostLikeCountKey,
};