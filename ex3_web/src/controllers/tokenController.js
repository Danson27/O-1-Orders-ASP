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


  // create the "Payload" (The data you want to hide inside the token)
  const tokenPayload = {
    userId: existingUser.id,
    role: existingUser.role || 'customer'
  };

  // sign the token! It scrambles the payload using your secret key.
  // We also give it an expiration time of 2 hours for extra security.
  const signedToken = jwt.sign(tokenPayload, SECRET_KEY, { expiresIn: '2h' });

  return res.status(200).json({
    token: signedToken
  });
}

module.exports = {
  createToken
};