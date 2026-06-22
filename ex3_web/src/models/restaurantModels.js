
const db = require('../data/db');

let nextRestId = 1;

module.exports = {
    getAll: () => {
        return db.restaurants;
    },

    getById: (id) => {
        return db.restaurants.find(restaurant => restaurant.id === id);
    },

    create: (restaurantData) => {
        const newRestaurant = {
            id: String(nextRestId++),

            name: restaurantData.name || 'XXX',
            address: restaurantData.address || '',

            latitude: restaurantData.latitude !== undefined
                ? Number(restaurantData.latitude)
                : null,

            longitude: restaurantData.longitude !== undefined
                ? Number(restaurantData.longitude)
                : null,

            averageRating: restaurantData.averageRating !== undefined
                ? Number(restaurantData.averageRating)
                : 0,

            isKosher: restaurantData.isKosher === true || restaurantData.isKosher === 'true',

            reviews: restaurantData.reviews !== undefined
                ? Number(restaurantData.reviews)
                : 0,

            products: restaurantData.products || []
        };

        db.restaurants.push(newRestaurant);
        return newRestaurant;
    },

    updateById: (id, updateData) => {
        const index = db.restaurants.findIndex(restaurant => restaurant.id === id);

        if (index === -1) return null;

        const cleanUpdateData = { ...updateData };

        if (cleanUpdateData.latitude !== undefined) {
            cleanUpdateData.latitude = Number(cleanUpdateData.latitude);
        }

        if (cleanUpdateData.longitude !== undefined) {
            cleanUpdateData.longitude = Number(cleanUpdateData.longitude);
        }

        if (cleanUpdateData.averageRating !== undefined) {
            cleanUpdateData.averageRating = Number(cleanUpdateData.averageRating);
        }

        if (cleanUpdateData.reviews !== undefined) {
            cleanUpdateData.reviews = Number(cleanUpdateData.reviews);
        }

        if (cleanUpdateData.isKosher !== undefined) {
            cleanUpdateData.isKosher =
                cleanUpdateData.isKosher === true || cleanUpdateData.isKosher === 'true';
        }

        db.restaurants[index] = {
            ...db.restaurants[index],
            ...cleanUpdateData
        };

        return db.restaurants[index];
    },

    deleteById: (id) => {
        const index = db.restaurants.findIndex(restaurant => restaurant.id === id);

        if (index === -1) return false;

        db.restaurants.splice(index, 1);
        return true;
    }
};

