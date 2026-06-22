const express = require('express');
const router = express.Router();
const searchController = require('../controllers/searchController');

// Handles GET /api/search/:query
router.get('/:query', searchController.searchAll);

module.exports = router;