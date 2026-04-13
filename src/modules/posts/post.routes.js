const express = require('express');
const asyncHandler = require('../../shared/utils/asyncHandler');
const authenticate = require('../../shared/middleware/authenticate');
const postController = require('./post.controller');

const router = express.Router();

router.post('/', authenticate, asyncHandler(postController.createPost));
router.get('/user/:userId', asyncHandler(postController.getPostsByUserId));
router.get('/:postId', asyncHandler(postController.getPostById));

module.exports = router;