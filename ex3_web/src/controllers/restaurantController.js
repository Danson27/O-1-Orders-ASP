const Restaurant = require('../models/restaurantModels');
const User = require('../models/userModels');
const fs = require('fs');

const isValidLatitude = (latitude) => {
    const num = Number(latitude);
    return !Number.isNaN(num) && num >= -90 && num <= 90;
};

const isValidLongitude = (longitude) => {
    const num = Number(longitude);
    return !Number.isNaN(num) && num >= -180 && num <= 180;
};

// new get function to fetch all restaurants from MongoDB
async function getRestaurants(req, res) {
    try {
        const allRests = await Restaurant.find({});
        return res.status(200).type('json').send(JSON.stringify(allRests, null, 2) + '\n');
    } catch (error) {
        console.error("Error fetching restaurants:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
}

// new get function to fetch a restaurant by ID from MongoDB
async function getRestaurantById(req, res) {
    try {
        const restaurantId = await Restaurant.findById(req.params.id);
        if (!restaurantId) {
            return res.status(404).json({
                error: 'Restaurant not found'
            });
        }
        res.status(200).json(
            { restaurant: restaurantId }
        );
    } catch (error) {
        console.error("Error fetching restaurant by ID:", error);
        res.status(500).json({ error: 'Internal server error' });

    }
}

// new post function to create a restaurant in MongoDB
async function createRestaurant(req, res) {
    try {
        const userId = req.headers['user-id'];
        console.log("Evaluated userId:", userId, "| Type:", typeof userId);

        if (!userId || userId === 'null' || userId === 'undefined') {
            return res.status(401).json({
                error: "Unauthorized: You must be logged in to create a restaurant."
            });
        }

        let user;
        try {
            user = await User.findById(userId);
        } catch (err) {
            // If the userId format is invalid (not a 24-character hex), it throws an error.
            // We catch it here to gracefully return a 403 rather than a 500 server crash.
            return res.status(403).json({
                error: "Forbidden: You do not have Admin privileges."
            });
        }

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
            ownerId: String(userId)
            // Notice we omit 'products: []' because Mongoose automatically 
            // creates empty arrays for sub-documents defined in the Schema!
        };

        // 3. Save to MongoDB
        const newRestaurant = new Restaurant(restaurantData);
        await newRestaurant.save();

        return res.status(201)
            .location('/api/restaurants/' + newRestaurant._id) // Map to MongoDB's _id
            .send();

    } catch (error) {
        console.error("Error creating restaurant:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

// new put function to update a restaurant in MongoDB
async function updateRestaurant(req, res) {
    try {
        const userId = req.headers['user-id'];
        console.log("Evaluated userId:", userId, "| Type:", typeof userId);

        if (!userId || userId === 'null' || userId === 'undefined') {
            return res.status(401).json({
                error: "Unauthorized: You must be logged in to update a restaurant."
            });
        }

        let user;
        try {
            user = await User.findById(userId);
        } catch (err) {
            // If the userId format is invalid (not a 24-character hex), it throws an error.
            // We catch it here to gracefully return a 403 rather than a 500 server crash.
            return res.status(403).json({
                error: "Forbidden: You do not have Admin privileges."
            });
        }

        if (!user || user.role !== 'admin') {
            return res.status(403).json({
                error: "Forbidden: You do not have Admin privileges."
            });
        }
        const restaurantId = req.params.id;
        const {
            name,
            address,
            latitude,
            longitude,
            averageRating,
            reviews,
            isKosher
        } = req.body;
        const updates = {};
        if (name !== undefined) {
            updates.name = name;
        }
        if (address !== undefined) {
            updates.address = address;
        }
        if (latitude !== undefined) {
            if (!isValidLatitude(latitude)) {
                return res.status(400).json({
                    error: "Latitude must be a number between -90 and 90"
                });
            }
            updates.latitude = Number(latitude);
        }
        if (longitude !== undefined) {
            if (!isValidLongitude(longitude)) {
                return res.status(400).json({
                    error: "Longitude must be a number between -180 and 180"
                });
            }
            updates.longitude = Number(longitude);
        }
        if (averageRating !== undefined) {
            updates.averageRating = Number(averageRating);
        }
        if (reviews !== undefined) {
            updates.reviews = Number(reviews);
        }
        if (isKosher !== undefined) {
            updates.isKosher = isKosher === true || isKosher === 'true';
        }

        const updatedRestaurant = await Restaurant.findByIdAndUpdate(
            restaurantId,
            updates,
            { new: true } // Return the updated document
        );

        if (!updatedRestaurant) {
            return res.status(404).json({
                error: "Restaurant not found"
            });
        }
        return res.status(200).json(updatedRestaurant);
    } catch (error) {
        console.error("Error updating restaurant:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

// new delete function to remove a restaurant from MongoDB
async function deleteRestaurant(req, res) {
    try {
        const userId = req.headers['user-id'];
        console.log("Evaluated userId:", userId, "| Type:", typeof userId);

        if (!userId || userId === 'null' || userId === 'undefined') {
            return res.status(401).json({
                error: "Unauthorized: You must be logged in to update a restaurant."
            });
        }

        let user;
        try {
            user = await User.findById(userId);
        } catch (err) {
            // If the userId format is invalid (not a 24-character hex), it throws an error.
            // We catch it here to gracefully return a 403 rather than a 500 server crash.
            return res.status(403).json({
                error: "Forbidden: You do not have Admin privileges."
            });
        }

        if (!user || user.role !== 'admin') {
            return res.status(403).json({
                error: "Forbidden: You do not have Admin privileges."
            });
        }
    const restaurantId = req.params.id;
    const deletedRestaurant = await Restaurant.findByIdAndDelete(restaurantId);

    if (!deletedRestaurant) {
        return res.status(404).json({
            error: "Restaurant not found"
        });
    }

    return res.status(200).json({ message: "Restaurant deleted successfully" });
    } catch (error) {
        console.error("Error deleting restaurant:", error);
        res.status(500).json({ error: "Internal server error" });
    }
    
}

module.exports = {
    getRestaurants,
    getRestaurantById,
    createRestaurant,
    updateRestaurant,
    deleteRestaurant
};
