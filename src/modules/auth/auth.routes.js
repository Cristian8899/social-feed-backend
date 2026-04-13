const express = require('express');
const asyncHandler = require('../../shared/utils/asyncHandler');
const authController = require('./auth.controller');

const router = express.Router();

router.post('/register', asyncHandler(authController.register));
router.post('/login', asyncHandler(authController.login));

module.exports = router;