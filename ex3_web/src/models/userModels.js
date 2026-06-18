const db = require('../data/db');
const { get } = require('../routes/userRoutes');

let nextUserId = 1;

function getAllUsers() {
  return db.users; // Return the entire array from the database
}

function createUser(
  username,
  password,
  name,
  phone,
  address,
  latitude,
  longitude,
  profilePic,
  role = 'customer'
) {
  const user = {
    id: String(nextUserId++),
    username,
    password,
    name,
    phone,
    address,
    latitude: latitude !== undefined ? Number(latitude) : null,
    longitude: longitude !== undefined ? Number(longitude) : null,
    profilePic: profilePic,
    role: role || 'customer'
  };

  db.users.push(user);
  return user;
}

function findUserById(id) {
  return db.users.find(user => user.id === id);
}

function findUserByUsername(username) {
  return db.users.find(user => user.username === username);
}

function findUserByUsernameAndPassword(username, password) {
  return db.users.find(
    user => user.username === username && user.password === password
  );
}

function updateUser(id, updates) {
  const user = findUserById(id);

  if (!user) {
    return null;
  }

  if (updates.name !== undefined) {
    user.name = updates.name;
  }

  if (updates.phone !== undefined) {
    user.phone = updates.phone;
  }

  if (updates.address !== undefined) {
    user.address = updates.address;
  }

  if (updates.latitude !== undefined) {
    user.latitude = Number(updates.latitude);
  }

  if (updates.longitude !== undefined) {
    user.longitude = Number(updates.longitude);
  }

  return user;
}

module.exports = {
  createUser,
  findUserById,
  findUserByUsername,
  findUserByUsernameAndPassword,
  updateUser,
  getAllUsers
};