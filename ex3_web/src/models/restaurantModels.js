
const db = require('../data/db');
let nextRestId = 1;

module.exports = {
    getAll: ()=> {
        return db.restaurants;
    },

    // getById (Maps to GET /api/restaurants/:id)
    getById: (id) => {
        return db.restaurants.find(restaurant => restaurant.id === id);
    },
    // create (Maps to POST /api/restaurants)
    create: (restaurantData) => {
        const newRestaurant ={
            id: String(nextRestId++),
            // default restaurant data incase user does not input everything
            name: 'XXX',
            averageRating: 0,
            isKosher: false,
            reviews: 0,
            products: [],
            ...restaurantData
        };
        db.restaurants.push(newRestaurant);
        return newRestaurant;
    },
    // updateById (Maps to PATCH /api/restaurants/:id)
    updateById: (id, updateData) => {
        const index = db.restaurants.findIndex(restaurant => restaurant.id === id);
        // if restaurant index not found, return null
        // The Controller will see null and know it needs to send an HTTP 404 Not Found response back to the client.
        if (index === -1) return null;
        db.restaurants[index] = { ...db.restaurants[index], ...updateData };
        return db.restaurants[index]
    },
    // deleteById (Maps to DELETE /api/restaurants/:id)
    deleteById: (id) => {
        const index = db.restaurants.findIndex(restaurant => restaurant.id === id);
        
        if (index === -1) return false; // Not found

        // Use .splice() to remove 1 item at the found index
        db.restaurants.splice(index, 1);
        return true; // Successfully deleted
    }
};


