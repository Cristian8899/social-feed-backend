const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AppError = require('../../shared/errors/AppError');
const { JWT_SECRET } = require('../../infrastructure/config/env');
const userRepository = require('../users/user.repository');
const { validateRegister, validateLogin } = require('./auth.validators');

async function register(payload) {
  validateRegister(payload);

  const username = payload.username.trim();

  const existingUser = await userRepository.findUserByUsername(username);
  if (existingUser) {
    throw new AppError('Username already exists', 409);
  }

  const passwordHash = await bcrypt.hash(payload.password, 10);

  const user = await userRepository.createUser({
    username,
    passwordHash,
  });

  const token = signToken(user);

  return {
    user: mapUser(user),
    token,
  };
}

async function login(payload) {
  validateLogin(payload);

  const username = payload.username.trim();
  const user = await userRepository.findUserByUsername(username);

  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  const isPasswordValid = await bcrypt.compare(payload.password, user.password_hash);

  if (!isPasswordValid) {
    throw new AppError('Invalid credentials', 401);
  }

  const token = signToken(user);

  return {
    user: mapUser(user),
    token,
  };
}

function signToken(user) {
  return jwt.sign(
    {
      sub: String(user.id),
      username: user.username,
    },
    JWT_SECRET,
    {
      expiresIn: '7d',
    }
  );
}

function mapUser(user) {
  return {
    id: Number(user.id),
    username: user.username,
    createdAt: user.created_at,
  };
}

module.exports = {
  register,
  login,
};