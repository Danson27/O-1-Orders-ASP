const User = require('../models/userModels');
const fs = require('fs');

function isValidLatitude(lat) {
  const num = Number(lat);
  return !Number.isNaN(num) && num >= -90 && num <= 90;
}

function isValidLongitude(lon) {
  const num = Number(lon);      
  return !Number.isNaN(num) && num >= -180 && num <= 180;
}

async function createUser(req, res) {
  try {
    const {
      username,
      password,
      name,
      phone,
      address,
      latitude,
      longitude,
      profilePic,
      role
    } = req.body;

  let profilePicPath = 'uploads/default-avatar.png';

    if (req.file) {
      const oldPath = req.file.path;
      const newPath = req.file.path + '.png';

      fs.renameSync(oldPath, newPath);

      profilePicPath = newPath.replace(/\\/g, '/');
    }

    if (!username) {
      return res.status(400).json({ error: 'Username is required' });
    }
    
    if (!password) {
      return res.status(400).json({ error: 'Password is required' });
    }

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    if (!phone) {
      return res.status(400).json({ error: 'Phone is required' });
    }

    if (!address) {
      return res.status(400).json({ error: 'Address is required' });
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

    const existingUser = await User.findOne({ username: username });
    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }
    
    const userRole = role === 'admin' ? 'admin' : 'customer';

    const user = new User({
      username,
      password,
      name,
      phone,
      address,
      latitude: Number(latitude),
      longitude: Number(longitude),
      profilePic: profilePicPath,
      role: userRole
    });

    await user.save();

    // Map _id to id for the frontend
    const userWithoutPassword = {
      id: user._id, 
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
      .location(`/api/users/${user._id}`)
      .json(userWithoutPassword);
      
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
async function getAllUsers(req, res) {
  try {
    // Fetch all users from MongoDB
    const allUsers = await User.find({});

    const safeUsers = allUsers.map(user => ({
      id: user._id, // Map _id to id
      username: user.username,
      name: user.name,
      role: user.role
    }));

    res.status(200).json(safeUsers);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ error: 'Internal server error' });   
  }
}

async function getUserById(req, res) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json ({ 
        error: 'User Not Found'
      });
    }
    res.status(200).json({
      id: user._id, // Map _id to id
      username: user.username,
      name: user.name,
      phone: user.phone,
      address: user.address,
      latitude: user.latitude,
      longitude: user.longitude,
      profilePic: user.profilePic || 'uploads/default-avatar.png',
      role: user.role || 'customer'
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
}
async function updateUser(req, res) {
  try {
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

    // 1. Update the document in MongoDB and return the modified version
    const updatedUser = await User.findByIdAndUpdate(
      targetId, 
      updates, 
      { new: true } );

    if (!updatedUser) {
      return res.status(404).json({
        error: "User not found"
      });
    }

    const userWithoutPassword = {
      id: updatedUser._id, // Map _id to id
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
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser
};





