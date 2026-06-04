const userModel = require('../models/userModels');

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

  return res.status(200).json({
    userId: existingUser.id
  });
}

module.exports = {
  createToken
};