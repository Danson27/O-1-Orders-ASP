const userModel = require('../models/userModels');
const jwt = require('jsonwebtoken');

const SECRET_KEY = "my_super_secret_assignment_key";

function createToken(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      error: 'Username and password are required'
    });
  }

  const existingUser = userModel.findUserByUsernameAndPassword(username, password);

  if (!existingUser) {
    return res.status(401).json({
      error: 'Invalid username or password'
    });
  }

  const tokenPayload = {
    userId: existingUser.id,
    role: existingUser.role || 'customer'
  };

  const signedToken = jwt.sign(tokenPayload, SECRET_KEY, { expiresIn: '2h' });

  return res.status(200).json({
    token: signedToken,
    user: {
      id: existingUser.id,
      username: existingUser.username,
      name: existingUser.name,
      phone: existingUser.phone,
      address: existingUser.address,
      latitude: existingUser.latitude,
      longitude: existingUser.longitude,
      profilePic: existingUser.profilePic || 'uploads/default-avatar.png',
      role: existingUser.role || 'customer'
    }
  });
}

module.exports = {
  createToken
};