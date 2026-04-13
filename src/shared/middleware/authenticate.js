const jwt = require('jsonwebtoken');
const AppError = require('../errors/AppError');
const { JWT_SECRET } = require('../../infrastructure/config/env');

module.exports = function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication required', 401));
  }

  const token = authHeader.slice('Bearer '.length);

  try {
    const payload = jwt.verify(token, JWT_SECRET);

    req.user = {
      id: Number(payload.sub),
      username: payload.username,
    };

    next();
  } catch (error) {
    next(new AppError('Invalid or expired token', 401));
  }
};