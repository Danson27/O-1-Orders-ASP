const Restaurant = require('../models/restaurantModels'); // We use the Restaurant model now
const User = require('../models/userModels');
const { sendCommandToCPP } = require('../../utils/tcpClient');

async function getProductsByRestaurantId(req, res) {
  try {
    const restaurantId = req.params.id;
    const userId = req.headers['user-id'];

    if (!userId) {
      return res.status(401).json({
        error: 'user-id header is required'
      });
    }

    const userExists = await User.findById(userId);
    if (!userExists) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({
        error: 'Restaurant not found'
      });
    }

    return res.status(200).json(restaurant.products);
  } catch (error) {
    console.error("Error fetching products by restaurant ID:", error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function createProduct(req, res) {
  try {
    const userId = req.headers['user-id'];

    if (!userId) {
      return res.status(401).json({
        error: 'user-id header is required'
      });
    }

    const userExists = await User.findById(userId);
    if (!userExists) {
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
        error: 'Name, description, and price are required'
      });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({
        error: 'Restaurant not found'
      });
    }
    
    restaurant.products.push({ name, description, price });

    await restaurant.save();

    const newProduct = restaurant.products[restaurant.products.length - 1];

   return res
      .status(201)
      .location(`/api/restaurants/${restaurantId}/products/${newProduct._id}`)
      .json(newProduct);
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ error: 'Internal server error' });
  }
}async function getProductById(req, res) {
  try {
    const restaurantId = req.params.id;
    const productId = req.params.pId;
    const userId = req.headers['user-id'];

    if (!userId) {
      return res.status(401).json({ error: 'user-id header is required' });
    }
    
    const userExists = await User.findById(userId);
    if (!userExists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }

    // Use Mongoose's .id() method to search the embedded array
    const product = restaurant.products.id(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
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

    return res.status(200).json(product);
  } catch (error) {
    console.error("Error fetching product by ID:", error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function updateProduct(req, res) {
  try {
    const restaurantId = req.params.id;
    const productId = req.params.pId;
    const userId = req.headers['user-id'];

    if (!userId) {
      return res.status(401).json({ error: 'user-id header is required' });
    }
    
    const userExists = await User.findById(userId);
    if (!userExists) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // must be admin
    if (userExists.role !== 'admin') {
      return res.status(403).json({ error: "Forbidden: You do not have Admin privileges." });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }

    const product = restaurant.products.id(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Apply the updates to the specific sub-document
    const { name, description, price } = req.body;
    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = Number(price);

    // Save the parent document
    await restaurant.save();

    return res.status(204).end();
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function deleteProduct(req, res) {
  try {
    const restaurantId = req.params.id;
    const productId = req.params.pId;
    const userId = req.headers['user-id'];

    if (!userId) {
      return res.status(401).json({ error: 'user-id header is required' });
    }
    
    const userExists = await User.findById(userId);
    if (!userExists) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // must be admin
    if (userExists.role !== 'admin') {
      return res.status(403).json({ error: "Forbidden: You do not have Admin privileges." });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }

    const product = restaurant.products.id(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Mongoose command to remove a sub-document
    product.deleteOne();
    
    // Save the parent document to finalize the deletion
    await restaurant.save();

    return res.status(204).end();
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  getProductsByRestaurantId,
  createProduct,
  getProductById,
  updateProduct,
  deleteProduct
};