const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');

// POST /api/users
// Create/register a new user
router.post('/', userController.createUser);

// GET /api/users/:id
// Get user details by id
router.get('/:id', userController.getUserById);

module.exports = router;