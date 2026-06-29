const express = require('express');
const router = express.Router();
const restaurantController = require('../controllers/restaurantController');
const productController = require('../controllers/productController'); 

// Map standard routes
router.get('/', restaurantController.getRestaurants);
router.post('/', restaurantController.createRestaurant);

// Map routes that require an ID parameter
router.get('/:id', restaurantController.getRestaurantById);
router.patch('/:id', restaurantController.updateRestaurant);
router.delete('/:id', restaurantController.deleteRestaurant);
// Map routes for specific products inside a restaurant
router.put('/:id/products/:pId', productController.updateProduct);
router.delete('/:id/products/:pId', productController.deleteProduct);
module.exports = router;