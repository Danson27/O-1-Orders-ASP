const db = require('../data/db');

let nextUserId = 1;

function createUser(username, password, name, phone, address, profilePic, role = 'customer') {
  const user = {
    id: String(nextUserId++),
    username,
    password,
    name,
    phone,
    address,
    profilePic: profilePic,
    role: role
  };

  db.users.push(user);
  return user;
}

function findUserById(id) {
  return db.users.find(user => user.id === id);
}
function getAllUsers() {
  return db.users;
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
  // 1. Find the exact user reference in the database
  const user = findUserById(id);
  
  if (!user) {
    return null; // Return null if they don't exist
  }

  // 2. Apply the updates (only if they were actually provided)
  if (updates.name !== undefined) user.name = updates.name;
  if (updates.phone !== undefined) user.phone = updates.phone;
  if (updates.address !== undefined) user.address = updates.address;

  // 3. Return the newly updated user object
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