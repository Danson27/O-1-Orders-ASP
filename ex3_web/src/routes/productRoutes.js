const express = require('express');
const router = express.Router();

const productController = require('../controllers/productController');

// GET /api/restaurants/:id/products
router.get('/:id/products', productController.getProductsByRestaurantId);

// POST /api/restaurants/:id/products
router.post('/:id/products', productController.createProduct);

// GET /api/restaurants/:id/products/:pId
router.get('/:id/products/:pId', productController.getProductById);

// PATCH /api/restaurants/:id/products/:pId
router.patch('/:id/products/:pId', productController.updateProduct);

// DELETE /api/restaurants/:id/products/:pId
router.delete('/:id/products/:pId', productController.deleteProduct);

module.exports = router;