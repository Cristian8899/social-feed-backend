const followService = require('./follow.service');

async function createFollow(req, res) {
  const follow = await followService.createFollow(req.body, req.user.id);
  res.status(201).json(follow);
}

async function deleteFollow(req, res) {
  const follow = await followService.deleteFollow(req.body, req.user.id);
  res.status(200).json(follow);
}

async function getFollowersByUserId(req, res) {
  const followers = await followService.getFollowersByUserId(req.params.userId);
  res.status(200).json({
    count: followers.length,
    followers,
  });
}

async function getFolloweesByUserId(req, res) {
  const followees = await followService.getFolloweesByUserId(req.params.userId);
  res.status(200).json({
    count: followees.length,
    followees,
  });
}

module.exports = {
  createFollow,
  deleteFollow,
  getFollowersByUserId,
  getFolloweesByUserId,
};