const Restaurant = require('../models/restaurantModels');
const userModel = require('../models/userModels');

const isValidLatitude = (latitude) => {
    const num = Number(latitude);
    return !Number.isNaN(num) && num >= -90 && num <= 90;
};

const isValidLongitude = (longitude) => {
    const num = Number(longitude);
    return !Number.isNaN(num) && num >= -180 && num <= 180;
};

// GET /api/restaurants
const getRestaurants = (req, res) => {
    const allRestaurants = Restaurant.getAll();
    return res.status(200).type('json').send(JSON.stringify(allRestaurants, null, 2) + '\n');
};

// GET /api/restaurants/:id
const getRestaurantById = (req, res) => {
    const id = req.params.id;
    const restaurant = Restaurant.getById(id);

    if (!restaurant) {
        const errorMessage = { error: "Restaurant not found" };
        return res.status(404).type('json').send(JSON.stringify(errorMessage, null, 2) + '\n');
    }

    return res.status(200).type('json').send(JSON.stringify(restaurant, null, 2) + '\n');
};

// POST /api/restaurants
const createRestaurant = (req, res) => {
    const userId = req.headers['user-id'];

    console.log("Evaluated userId:", userId, "| Type:", typeof userId);

    if (!userId || userId === 'null' || userId === 'undefined') {
        return res.status(401).json({
            error: "Unauthorized: You must be logged in to create a restaurant."
        });
    }

    const user = userModel.findUserById(userId);

    if (!user || user.role !== 'admin') {
        return res.status(403).json({
            error: "Forbidden: You do not have Admin privileges."
        });
    }

    const {
        name,
        address,
        latitude,
        longitude,
        averageRating,
        reviews,
        isKosher
    } = req.body;

    if (!name || !name.trim()) {
        return res.status(400).json({
            error: "Restaurant name is required"
        });
    }

    if (!address || !address.trim()) {
        return res.status(400).json({
            error: "Restaurant address is required"
        });
    }

    if (latitude === undefined || latitude === '' || !isValidLatitude(latitude)) {
        return res.status(400).json({
            error: "Latitude must be a number between -90 and 90"
        });
    }

    if (longitude === undefined || longitude === '' || !isValidLongitude(longitude)) {
        return res.status(400).json({
            error: "Longitude must be a number between -180 and 180"
        });
    }

    const restaurantData = {
        name,
        address,
        latitude: Number(latitude),
        longitude: Number(longitude),
        averageRating: Number(averageRating) || 0,
        reviews: Number(reviews) || 0,
        isKosher: isKosher === true || isKosher === 'true',
        products: []
    };

    const newRestaurant = Restaurant.create(restaurantData);

    return res.status(201)
        .location('/api/restaurants/' + newRestaurant.id)
        .send();
};

// PATCH /api/restaurants/:id
const updateRestaurant = (req, res) => {
    const userId = req.headers['user-id'];

    if (!userId || userId === 'null' || userId === 'undefined') {
        return res.status(401).json({
            error: "Unauthorized: You must be logged in to edit a restaurant."
        });
    }

    const user = userModel.findUserById(userId);

    if (!user || user.role !== 'admin') {
        return res.status(403).json({
            error: "Forbidden: You do not have Admin privileges."
        });
    }

    const id = req.params.id;

    const updateData = { ...req.body };

    if (updateData.name !== undefined && !updateData.name.trim()) {
        return res.status(400).json({
            error: "Restaurant name cannot be empty"
        });
    }

    if (updateData.address !== undefined && !updateData.address.trim()) {
        return res.status(400).json({
            error: "Restaurant address cannot be empty"
        });
    }

    if (updateData.latitude !== undefined) {
        if (updateData.latitude === '' || !isValidLatitude(updateData.latitude)) {
            return res.status(400).json({
                error: "Latitude must be a number between -90 and 90"
            });
        }

        updateData.latitude = Number(updateData.latitude);
    }

    if (updateData.longitude !== undefined) {
        if (updateData.longitude === '' || !isValidLongitude(updateData.longitude)) {
            return res.status(400).json({
                error: "Longitude must be a number between -180 and 180"
            });
        }

        updateData.longitude = Number(updateData.longitude);
    }

    if (updateData.averageRating !== undefined) {
        updateData.averageRating = Number(updateData.averageRating) || 0;
    }

    if (updateData.reviews !== undefined) {
        updateData.reviews = Number(updateData.reviews) || 0;
    }

    if (updateData.isKosher !== undefined) {
        updateData.isKosher = updateData.isKosher === true || updateData.isKosher === 'true';
    }

    const updatedRestaurant = Restaurant.updateById(id, updateData);

    if (!updatedRestaurant) {
        const errorMessage = { error: "Restaurant not found" };
        return res.status(404).type('json').send(JSON.stringify(errorMessage, null, 2) + '\n');
    }

    return res.status(204).send();
};

// DELETE /api/restaurants/:id
const deleteRestaurant = (req, res) => {
    const userId = req.headers['user-id'];

    if (!userId || userId === 'null' || userId === 'undefined') {
        return res.status(401).json({
            error: "Unauthorized: You must be logged in to delete."
        });
    }

    const user = userModel.findUserById(userId);

    if (!user || user.role !== 'admin') {
        return res.status(403).json({
            error: "Forbidden: You do not have Admin privileges."
        });
    }

    const id = req.params.id;
    const isDeleted = Restaurant.deleteById(id);

    if (!isDeleted) {
        const errorMessage = { error: "Restaurant not found" };
        return res.status(404).type('json').send(JSON.stringify(errorMessage, null, 2) + '\n');
    }

    return res.status(204).send();
};

const addReview = (req, res) => {
    const restId = req.params.id;
    const { rating } = req.body;
    const userId = req.headers['user-id'];

    if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
    }

    const restaurant = Restaurant.getById(restId);

    if (!restaurant) {
        return res.status(404).json({ error: "Restaurant not found" });
    }

    const numRating = Number(rating);

    if (Number.isNaN(numRating) || numRating < 1 || numRating > 5) {
        return res.status(400).json({
            error: "Rating must be a number between 1 and 5"
        });
    }

    const currentAvg = Number(restaurant.averageRating) || 0;
    const currentReviews = Number(restaurant.reviews) || 0;

    const currentTotalScore = currentAvg * currentReviews;
    const newReviewsCount = currentReviews + 1;
    const newAverage = (currentTotalScore + numRating) / newReviewsCount;

    const updatedRestaurant = Restaurant.updateById(restId, {
        reviews: newReviewsCount,
        averageRating: Number(newAverage.toFixed(1))
    });

    if (!updatedRestaurant) {
        return res.status(500).json({ error: "Failed to save review" });
    }

    return res.status(200).json(updatedRestaurant);
};

module.exports = {
    getRestaurants,
    getRestaurantById,
    createRestaurant,
    updateRestaurant,
    deleteRestaurant,
    addReview
};
