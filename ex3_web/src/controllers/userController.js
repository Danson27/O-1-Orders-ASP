const userModel = require('../models/userModels');
const fs = require('fs'); // Required for renaming

function createUser(req, res) {
  const { username, password, name, phone, address, role } = req.body;
  
  let profilePicPath = 'uploads/default-avatar.png';

  if (req.file) {
    // 1. Get the current path
    const oldPath = req.file.path;
    // 2. Create a new path with .png added
    const newPath = req.file.path + '.png';
    
    // 3. Rename the file on the disk
    fs.renameSync(oldPath, newPath);
    
    // 4. Update the path string to include the extension and fix slashes
    profilePicPath = newPath.replace(/\\/g, '/');
  }

  if (!username || !password || !name || !phone || !address) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const existingUser = userModel.findUserByUsername(username);

  if (existingUser) {
    return res.status(400).json({ error: 'Username already exists' });
  }

  const userRole = (role === 'admin') ? 'admin' : 'customer';

  // Pass the final profilePicPath (with .png) to your model
  const user = userModel.createUser(username, password, name, phone, address, profilePicPath, userRole);

  const userWithoutPassword = {
    id: user.id,
    username: user.username,
    name: user.name,
    phone: user.phone,
    address: user.address,
    profilePic: profilePicPath,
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

    // Security Check: Strip out the passwords!
    const safeUsers = allUsers.map(user => ({
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role
    }));

    res.status(200).json(safeUsers);
  } catch (error) {
    console.error("Error fetching all users:", error);
    res.status(500).json({ message: "Internal server error" });
  }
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
    address: user.address,
    // Ensure the fallback is used if user.profilePic is missing
    profilePic: user.profilePic || 'uploads/default-avatar.png',
    role: user.role || 'customer'
  });
  }

  function updateUser(req,res) {
    const userId = req.headers['user-id'];
    const targetId = req.params.id;

    if (!userId || String(userId) !== String(targetId)) {
    return res.status(401).json({ error: "Unauthorized: You can only edit your own profile." });
    }

    const { name, phone, address } = req.body;

    // build the updates object
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (address !== undefined) updates.address = address;
    

    const updatedUser = userModel.updateUser(targetId, updates);

    if (!updatedUser) {
    return res.status(404).json({ error: "User not found" });
    }
    const userWithoutPassword = {
    id: updatedUser.id,
    username: updatedUser.username,
    name: updatedUser.name,
    phone: updatedUser.phone,
    address: updatedUser.address,
    profilePic: updatedUser.profilePic || 'uploads/default-avatar.png'
    };

    res.status(200).json(userWithoutPassword);

  }
module.exports = {
  createUser,
  getUserById,
  updateUser,
  getAllUsers
};