const userModel = require('../models/userModels');
const fs = require('fs');

function isValidLatitude(latitude) {
  const num = Number(latitude);
  return !Number.isNaN(num) && num >= -90 && num <= 90;
}

function isValidLongitude(longitude) {
  const num = Number(longitude);
  return !Number.isNaN(num) && num >= -180 && num <= 180;
}

function createUser(req, res) {
  const {
    username,
    password,
    name,
    phone,
    address,
    latitude,
    longitude,
    role
  } = req.body;

  let profilePicPath = 'uploads/default-avatar.png';

  if (req.file) {
    const oldPath = req.file.path;
    const newPath = req.file.path + '.png';

    fs.renameSync(oldPath, newPath);

    profilePicPath = newPath.replace(/\\/g, '/');
  }

  if (!username || !password || !name || !phone || !address) {
    return res.status(400).json({
      error: 'Missing required fields'
    });
  }

  if (latitude === undefined || latitude === '' || !isValidLatitude(latitude)) {
    return res.status(400).json({
      error: 'Latitude must be a number between -90 and 90'
    });
  }

  if (longitude === undefined || longitude === '' || !isValidLongitude(longitude)) {
    return res.status(400).json({
      error: 'Longitude must be a number between -180 and 180'
    });
  }

  const existingUser = userModel.findUserByUsername(username);

  if (existingUser) {
    return res.status(400).json({
      error: 'Username already exists'
    });
  }

  const userRole = role === 'admin' ? 'admin' : 'customer';

  const user = userModel.createUser(
    username,
    password,
    name,
    phone,
    address,
    latitude,
    longitude,
    profilePicPath,
    userRole
  );

  const userWithoutPassword = {
    id: user.id,
    username: user.username,
    name: user.name,
    phone: user.phone,
    address: user.address,
    latitude: user.latitude,
    longitude: user.longitude,
    profilePic: user.profilePic || 'uploads/default-avatar.png',
    role: user.role
  };

  res
    .status(201)
    .location(`/api/users/${user.id}`)
    .json(userWithoutPassword);
}

function getAllUsers(req, res) {
  try {
    const allUsers = userModel.getAllUsers();

    const safeUsers = allUsers.map(user => ({
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role
    }));

    res.status(200).json(safeUsers);
  } catch (error) {
    console.error("Error fetching all users:", error);
    res.status(500).json({
      message: "Internal server error"
    });
  }
}

function getUserById(req, res) {
  const user = userModel.findUserById(req.params.id);

  if (!user) {
    return res.status(404).json({
      error: 'User not found'
    });
  }

  res.status(200).json({
    id: user.id,
    username: user.username,
    name: user.name,
    phone: user.phone,
    address: user.address,
    latitude: user.latitude,
    longitude: user.longitude,
    profilePic: user.profilePic || 'uploads/default-avatar.png',
    role: user.role || 'customer'
  });
}

function updateUser(req, res) {
  const userId = req.headers['user-id'];
  const targetId = req.params.id;

  if (!userId || String(userId) !== String(targetId)) {
    return res.status(401).json({
      error: "Unauthorized: You can only edit your own profile."
    });
  }

  const {
    name,
    phone,
    address,
    latitude,
    longitude
  } = req.body;

  const updates = {};

  if (name !== undefined) {
    updates.name = name;
  }

  if (phone !== undefined) {
    updates.phone = phone;
  }

  if (address !== undefined) {
    updates.address = address;
  }

  if (latitude !== undefined) {
    if (latitude === '' || !isValidLatitude(latitude)) {
      return res.status(400).json({
        error: 'Latitude must be a number between -90 and 90'
      });
    }

    updates.latitude = Number(latitude);
  }

  if (longitude !== undefined) {
    if (longitude === '' || !isValidLongitude(longitude)) {
      return res.status(400).json({
        error: 'Longitude must be a number between -180 and 180'
      });
    }

    updates.longitude = Number(longitude);
  }

  const updatedUser = userModel.updateUser(targetId, updates);

  if (!updatedUser) {
    return res.status(404).json({
      error: "User not found"
    });
  }

  const userWithoutPassword = {
    id: updatedUser.id,
    username: updatedUser.username,
    name: updatedUser.name,
    phone: updatedUser.phone,
    address: updatedUser.address,
    latitude: updatedUser.latitude,
    longitude: updatedUser.longitude,
    profilePic: updatedUser.profilePic || 'uploads/default-avatar.png',
    role: updatedUser.role || 'customer'
  };

  res.status(200).json(userWithoutPassword);
}

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser
};