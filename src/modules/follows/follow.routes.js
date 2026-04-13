const express = require('express');
const asyncHandler = require('../../shared/utils/asyncHandler');
const authenticate = require('../../shared/middleware/authenticate');
const followController = require('./follow.controller');

const router = express.Router();

router.post('/', authenticate, asyncHandler(followController.createFollow));
router.delete('/', authenticate, asyncHandler(followController.deleteFollow));
router.get('/followers/:userId', asyncHandler(followController.getFollowersByUserId));
router.get('/following/:userId', asyncHandler(followController.getFolloweesByUserId));

module.exports = router;