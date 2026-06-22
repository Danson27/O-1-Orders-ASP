const productModel = require('../models/productModels');
const userModel = require('../models/userModels')
const { sendCommandToCPP } = require('../../utils/tcpClient');

function getProductsByRestaurantId(req, res) {
  const restaurantId = req.params.id;
  const userId = req.headers['user-id'];

  if (!userId) {
    return res.status(401).json({
      error: 'user-id header is required'
    });
  }
  const userExists = userModel.findUserById(userId);
  if (!userExists) {
    // If user is undefined/null, stop the request right here.
    return res.status(404).json({
      error: 'User not found'
    });
  }
  const result = productModel.getProductsByRestaurantId(restaurantId);

  if (!result.restaurant) {
    return res.status(404).json({
      error: 'Restaurant not found'
    });
  }

  return res.status(200).json(result.products);
}

function createProduct(req, res) {
  const userId = req.headers['user-id'];

  if (!userId) {
    return res.status(401).json({
      error: 'user-id header is required'
    });
  }
  const userExists = userModel.findUserById(userId);
  if (!userExists) {
    // If user is undefined/null, stop the request right here.
    return res.status(404).json({
      error: 'User not found'
    });
  }
  // must be admin
  if (userExists.role !== 'admin') {
      return res.status(403).json({ error: "Forbidden: You do not have Admin privileges." });
  }
  
  const restaurantId = req.params.id;
  const { name, description, price } = req.body;

  if (!name || !description || price === undefined) {
    return res.status(400).json({
      error: 'Name, description and price are required'
    });
  }

  const result = productModel.createProduct(
    restaurantId,
    name,
    description,
    price
  );

  if (!result.restaurant) {
    return res.status(404).json({
      error: 'Restaurant not found'
    });
  }

  return res
    .status(201)
    .location(`/api/restaurants/${restaurantId}/products/${result.product.id}`)
    .json(result.product);
}

async function getProductById(req, res) {
  const restaurantId = req.params.id;
  const productId = req.params.pId;
  const userId = req.headers['user-id'];

  if (!userId) {
    return res.status(401).json({
      error: 'user-id header is required'
    });
  }
  const userExists = userModel.findUserById(userId);
  if (!userExists) {
    // If user is undefined/null, stop the request right here.
    return res.status(404).json({
      error: 'User not found'
    });
  }
  const result = productModel.findProductById(restaurantId, productId);

  if (!result.restaurant) {
    return res.status(404).json({
      error: 'Restaurant not found'
    });
  }

  if (!result.product) {
    return res.status(404).json({
      error: 'Product not found'
    });
  }

  try {
      let cppResponse = await sendCommandToCPP(`PATCH ${userId} ${productId}`);

      if (cppResponse.includes('404')) {
        cppResponse = await sendCommandToCPP(`POST ${userId} ${productId}`);
      }

      if (cppResponse.includes('400')) {
        return res.status(500).json({
          error: 'Exercise 2 server rejected the request'
        });
      }
    } catch (err) {
      return res.status(500).json({
        error: 'Failed to communicate with Exercise 2 server'
      });
    }

    return res.status(200).json(result.product);
  }


function updateProduct(req, res) {
  const restaurantId = req.params.id;
  const productId = req.params.pId;
  const userId = req.headers['user-id'];

  if (!userId) {
    return res.status(401).json({
      error: 'user-id header is required'
    });
  }
  const userExists = userModel.findUserById(userId);
  if (!userExists) {
    // If user is undefined/null, stop the request right here.
    return res.status(404).json({
      error: 'User not found'
    });
  }
  // must be admin
  if (userExists.role !== 'admin') {
      return res.status(403).json({ error: "Forbidden: You do not have Admin privileges." });
  }
  const result = productModel.updateProduct(
    restaurantId,
    productId,
    req.body
  );

  if (!result.restaurant) {
    return res.status(404).json({
      error: 'Restaurant not found'
    });
  }

  if (!result.product) {
    return res.status(404).json({
      error: 'Product not found'
    });
  }

  return res.status(204).end();
}

function deleteProduct(req, res) {
  const restaurantId = req.params.id;
  const productId = req.params.pId;
  const userId = req.headers['user-id'];

  if (!userId) {
    return res.status(401).json({
      error: 'user-id header is required'
    });
  }
  const userExists = userModel.findUserById(userId);
  if (!userExists) {
    // If user is undefined/null, stop the request right here.
    return res.status(404).json({
      error: 'User not found'
    });
  }
  // must be admin
  if (userExists.role !== 'admin') {
      return res.status(403).json({ error: "Forbidden: You do not have Admin privileges." });
  }
  const result = productModel.deleteProduct(restaurantId, productId);

  if (!result.restaurant) {
    return res.status(404).json({
      error: 'Restaurant not found'
    });
  }

  if (!result.deleted) {
    return res.status(404).json({
      error: 'Product not found'
    });
  }

  return res.status(204).end();
}

module.exports = {
  getProductsByRestaurantId,
  createProduct,
  getProductById,
  updateProduct,
  deleteProduct
};