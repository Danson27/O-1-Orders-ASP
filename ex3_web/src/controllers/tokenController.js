const User = require('../models/userModels'); // Changed to import the Mongoose Model
const jwt = require('jsonwebtoken');

const SECRET_KEY = "my_super_secret_assignment_key";

async function createToken(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        error: 'Username and password are required'
      });
    }

    // Mongoose findOne function to find a user by username and password
    const existingUser = await User.findOne({ 
      username: username, 
      password: password 
    });

    if (!existingUser) {
      return res.status(401).json({
        error: 'Invalid username or password'
      });
    }

    const tokenPayload = {
      userId: existingUser._id, 
      role: existingUser.role || 'customer'
    };

    const signedToken = jwt.sign(tokenPayload, SECRET_KEY, { expiresIn: '2h' });

    return res.status(200).json({
      token: signedToken,
      user: {
        id: existingUser._id, 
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

  } catch (error) {
    // error handling for database failures
    console.error("Error during login:", error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  createToken
};