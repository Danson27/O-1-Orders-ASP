const db = require('../data/db');

let nextUserId = 1;

function createUser(username, password, name, phone, address, profilePic) {
  const user = {
    id: String(nextUserId++),
    username,
    password,
    name,
    phone,
    address,
    profilePic: profilePic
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

module.exports = {
  createUser,
  findUserById,
  findUserByUsername,
  findUserByUsernameAndPassword
};