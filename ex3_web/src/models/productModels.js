const db = require('../data/db');
let nextProductId = 1;

function getProductsByRestaurantId(restaurantId) {
  const restaurant = db.restaurants.find(
    restaurant => restaurant.id === restaurantId
  );

  if (!restaurant) {
    return { restaurant: null, products: null };
  }

  return {
    restaurant: restaurant,
    products: restaurant.products || []
  };
}

function createProduct(restaurantId, name, description, price) {
  const restaurant = db.restaurants.find(
    restaurant => restaurant.id === restaurantId
  );

  if (!restaurant) {
    return { restaurant: null, product: null };
  }

  const product = {
    id: String(nextProductId++),
    restaurantId: restaurantId,
    name: name,
    description: description,
    price: price
  };

  if (!restaurant.products) {
    restaurant.products = [];
  }

  restaurant.products.push(product);

  return {
    restaurant: restaurant,
    product: product
  };
}

function findProductById(restaurantId, productId) {
  const restaurant = db.restaurants.find(
    restaurant => restaurant.id === restaurantId
  );

  if (!restaurant) {
    return { restaurant: null, product: null };
  }

  const product = (restaurant.products || []).find(
    product => product.id === productId
  );

  return {
    restaurant: restaurant,
    product: product || null
  };
}

function updateProduct(restaurantId, productId, updatedFields) {
  const result = findProductById(restaurantId, productId);

  if (!result.restaurant || !result.product) {
    return result;
  }

  if (updatedFields.name !== undefined) {
    result.product.name = updatedFields.name;
  }

  if (updatedFields.description !== undefined) {
    result.product.description = updatedFields.description;
  }

  if (updatedFields.price !== undefined) {
    result.product.price = updatedFields.price;
  }

  return result;
}

function deleteProduct(restaurantId, productId) {
  const restaurant = db.restaurants.find(
    restaurant => restaurant.id === restaurantId
  );

  if (!restaurant) {
    return { restaurant: null, deleted: false };
  }

  const productIndex = (restaurant.products || []).findIndex(
    product => product.id === productId
  );

  if (productIndex === -1) {
    return { restaurant: restaurant, deleted: false };
  }

  restaurant.products.splice(productIndex, 1);

  return { restaurant: restaurant, deleted: true };
}


module.exports = {
  getProductsByRestaurantId,
  createProduct,
  findProductById,
  updateProduct,
  deleteProduct
};
