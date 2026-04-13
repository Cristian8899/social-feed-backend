const express = require('express');
const asyncHandler = require('../../shared/utils/asyncHandler');
const authenticate = require('../../shared/middleware/authenticate');
const feedController = require('./feed.controller');

const router = express.Router();

router.get('/', authenticate, asyncHandler(feedController.getFeedByUserId));

module.exports = router;