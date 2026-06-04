const userModel = require('../models/userModels');

function createUser(req, res) {
  const { username, password, name, phone, address } = req.body;

  if (!username || !password || !name || !phone || !address) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const existingUser = userModel.findUserByUsername(username);

  if (existingUser) {
    return res.status(400).json({ error: 'Username already exists' });
  }

  const user = userModel.createUser(username, password, name, phone, address);

  const userWithoutPassword = {
    id: user.id,
    username: user.username,
    name: user.name,
    phone: user.phone,
    address: user.address
  };

  res
    .status(201)
    .location(`/api/users/${user.id}`)
    .json(userWithoutPassword);
}

function getUserById(req, res) {
  const user = userModel.findUserById(req.params.id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.status(200).json({
    id: user.id,
    username: user.username,
    name: user.name,
    phone: user.phone,
    address: user.address
  });
}

module.exports = {
  createUser,
  getUserById
};