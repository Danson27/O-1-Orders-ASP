const db = require('../data/db');

const searchAll = (req, res) => {
    // Grab the query and force it to lowercase for safe comparing
    const searchTerm = req.params.query.toLowerCase();

    // Search Restaurants
    const matchedRestaurants = (db.restaurants || []).filter(restaurant => {
        // We use safe optional chaining (?) or checks just in case a restaurant is missing a description
        const nameMatch = restaurant.name && restaurant.name.toLowerCase().includes(searchTerm);
        const descMatch = restaurant.description && restaurant.description.toLowerCase().includes(searchTerm);
        
        return nameMatch || descMatch;
    });

    // Search Products (Nested inside restaurants)
    let matchedProducts = [];
    
    (db.restaurants || []).forEach(restaurant => {
        (restaurant.products || []).forEach(product => {
            const nameMatch = product.name && product.name.toLowerCase().includes(searchTerm);
            const descMatch = product.description && product.description.toLowerCase().includes(searchTerm);
            
            if (nameMatch || descMatch) {
                matchedProducts.push(product);
            }
        });
    });

    // send back a clean, organized payload
    return res.status(200).json({
        restaurants: matchedRestaurants,
        products: matchedProducts
    });
};

module.exports = {
    searchAll
};