const express = require('express');
const router = express.Router();
const restaurantController = require('../controllers/restaurantController');

// Map standard routes
router.get('/', restaurantController.getRestaurants);
router.post('/', restaurantController.createRestaurant);

// Map routes that require an ID parameter
router.get('/:id', restaurantController.getRestaurantById);
router.patch('/:id', restaurantController.updateRestaurant);
router.delete('/:id', restaurantController.deleteRestaurant);
router.patch('/:id/rate', restaurantController.addReview);
module.exports = router;