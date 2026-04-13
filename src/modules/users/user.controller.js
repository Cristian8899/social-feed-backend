const userService = require('./user.service');

async function createUser(req, res) {
  const user = await userService.createUser(req.body);
  res.status(201).json(user);
}

async function getUserById(req, res) {
  const user = await userService.getUserById(req.params.userId);
  res.status(200).json(user);
}

async function getAllUsers(req, res) {
  const users = await userService.getAllUsers();
  res.status(200).json(users);
}

module.exports = {
  createUser,
  getUserById,
  getAllUsers,
};