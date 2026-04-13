const express = require('express');
const asyncHandler = require('../../shared/utils/asyncHandler');
const userController = require('./user.controller');

const router = express.Router();

router.get('/', asyncHandler(userController.getAllUsers));
router.get('/:userId', asyncHandler(userController.getUserById));

module.exports = router;