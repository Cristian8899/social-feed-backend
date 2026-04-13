const express = require('express');
const asyncHandler = require('../../shared/utils/asyncHandler');
const authenticate = require('../../shared/middleware/authenticate');
const likeController = require('./like.controller');

const router = express.Router();

router.post('/', authenticate, asyncHandler(likeController.createLike));
router.delete('/', authenticate, asyncHandler(likeController.deleteLike));

module.exports = router;