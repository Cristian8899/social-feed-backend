const likeService = require('./like.service');

async function createLike(req, res) {
  const like = await likeService.createLike(req.body, req.user.id);
  res.status(201).json(like);
}

async function deleteLike(req, res) {
  const like = await likeService.deleteLike(req.body, req.user.id);
  res.status(200).json(like);
}

module.exports = {
  createLike,
  deleteLike,
};