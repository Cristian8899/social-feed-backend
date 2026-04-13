const postService = require('./post.service');

async function createPost(req, res) {
  const post = await postService.createPost(req.body, req.user.id);
  res.status(201).json(post);
}

async function getPostById(req, res) {
  const post = await postService.getPostById(req.params.postId);
  res.status(200).json(post);
}

async function getPostsByUserId(req, res) {
  const result = await postService.getPostsByUserId(req.params.userId, req.query);
  res.status(200).json(result);
}

module.exports = {
  createPost,
  getPostById,
  getPostsByUserId,
};