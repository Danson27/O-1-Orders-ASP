const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ dest: 'uploads/' }); // Configures the file handler
const userController = require('../controllers/userController');

// POST /api/users
// Create/register a new user
// 'upload.single("profilePic")' to the registration route
router.post('/', upload.single('profilePic'), userController.createUser);

// GET /api/users/:id
// Get user details by id
router.get('/:id', userController.getUserById);
// In userRoutes.js
router.patch('/:id', userController.updateUser);
router.get('/', userController.getAllUsers);
module.exports = router;