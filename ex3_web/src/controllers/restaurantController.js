// Import the Restaurant model. 
// This acts as our "Database layer" (even though it's an array right now).
// The Controller asks the Model for data, and the Model does the actual searching/saving.
const Restaurant = require('../models/restaurantModels');
// need accsess to user model to determine if user is admin
const userModel = require('../models/userModels'); 
// ==========================================
// GET /api/restaurants
// Purpose: Fetch and return the entire list of restaurants
// ==========================================
const getRestaurants = (req, res) => {
    // Ask the Model for all data
    const allRestaurants = Restaurant.getAll();

    // Send the data back to the client as JSON with a 200 OK status
    return res.status(200).type('json').send(JSON.stringify(allRestaurants, null, 2) + '\n');
}

// ==========================================
// GET /api/restaurants/:id
// Purpose: Fetch a single restaurant by its unique ID
// ==========================================
const getRestaurantById = (req, res) => {
    // req.params catches dynamic variables in the URL. 
    // If the URL is /api/restaurants/123, req.params.id will be "123"
    const id = req.params.id;

    // Pass that ID to the Model to search the array
    const restaurant = Restaurant.getById(id);

    if (!restaurant) {
        const errorMessage = { error: "Restaurant not found" };
        return res.status(404).type('json').send(JSON.stringify(errorMessage, null, 2) + '\n');
    }

    // If found, return the specific restaurant object
    return res.status(200).type('json').send(JSON.stringify(restaurant, null, 2) + '\n');
};

// ==========================================
// POST /api/restaurants
// Purpose: Create a brand new restaurant
// ==========================================
const createRestaurant = (req, res) => {
    const userId = req.headers['user-id'];
    console.log("Evaluated userId:", userId, "| Type:", typeof userId);
    // ------------------

    if (!userId || userId === 'null' || userId === 'undefined') {
        return res.status(401).json({ error: "Unauthorized: You must be logged in to create a restaurant." });
    }
    const user = userModel.findUserById(userId);
    if (!user || user.role !== 'admin') {
        return res.status(403).json({ error: "Forbidden: You do not have Admin privileges." });
    }


    if (!req.body.name) {
        const errorMessage = { error: "Name is required" };
        // We use our pretty-print JSON trick here too!
        return res.status(400).type('json').send(JSON.stringify(errorMessage, null, 2) + '\n');
    }
    

    // req.body contains the JSON data the client sent in their request 
    // (e.g., { "name": "Pizza Hut", "description": "Good pizza" })
    // We pass this raw data straight to the Model to generate an ID and save it.
    const newRestaurant = Restaurant.create(req.body);
    
    // 201 Created is the standard HTTP status code for a successful POST request
    return res.status(201)
              .location('/api/restaurants/' + newRestaurant.id)
              .send();
};

// ==========================================
// PATCH /api/restaurants/:id
// Purpose: Update specific fields of an existing restaurant
// ==========================================
const updateRestaurant = (req, res) => {
    const userId = req.headers['user-id'];
    
    if (!userId || userId === 'null' || userId === 'undefined') {
        return res.status(401).json({ error: "Unauthorized: You must be logged in to edit a restaurant." });
    }
    const user = userModel.findUserById(userId);
    if (!user || user.role !== 'admin') {
        return res.status(403).json({ error: "Forbidden: You do not have Admin privileges." });
    }
    // Grab the ID from the URL so we know WHICH restaurant to update
    const id = req.params.id;

    // Pass BOTH the ID and the new data (req.body) to the Model
    const updatedRestaurant = Restaurant.updateById(id, req.body);

    // If the Model returns null, it means the ID didn't exist in our array
    if (!updatedRestaurant) {
        const errorMessage = { error: "Restaurant not found" };
        return res.status(404).type('json').send(JSON.stringify(errorMessage, null, 2) + '\n');
    }
    
    return res.status(204).send();
};

// ==========================================
// DELETE /api/restaurants/:id
// Purpose: Remove a restaurant from the system completely
// ==========================================
const deleteRestaurant = (req, res) => {

    // --- SECURITY CHECK ---
    // must be logged in
    const userId = req.headers['user-id'];
    if (!userId || userId === 'null' || userId === 'undefined') {
        return res.status(401).json({ error: "Unauthorized: You must be logged in to delete." });
    }
    // must be admin
    const user = userModel.findUserById(userId);
    if (!user || user.role !== 'admin') {
        return res.status(403).json({ error: "Forbidden: You do not have Admin privileges." });
    }
    // -------------------------------

    // Grab the ID from the URL
    const id = req.params.id;
    
    // The Model delete function returns a boolean (true if deleted, false if not found)
    const isDeleted = Restaurant.deleteById(id);

    // If false, the ID was bad
    if (!isDeleted) {
        const errorMessage = { error: "Restaurant not found" };
        return res.status(404).type('json').send(JSON.stringify(errorMessage, null, 2) + '\n');
    }
    
    // 204 No Content is the standard success response for DELETE. 
    // It tells the client "It worked, but I have no data to send back to you."
    // Notice we use .send() instead of .json() because there is no JSON body attached to a 204.
    res.status(204).send(); 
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

    // --- The Math: New Average Calculation ---
    const currentAvg = Number(restaurant.averageRating) || 0;
    const currentReviews = Number(restaurant.reviews) || 0;

    const currentTotalScore = currentAvg * currentReviews;
    const newReviewsCount = currentReviews + 1;
    const newAverage = (currentTotalScore + numRating) / newReviewsCount;

    // FIXED: Uncommented the save line and updated to use 'Restaurant'
    const updatedRestaurant = Restaurant.updateById(restId, { 
        reviews: newReviewsCount, 
        averageRating: Number(newAverage.toFixed(1)) 
    });

    if (!updatedRestaurant) {
         return res.status(500).json({ error: "Failed to save review" });
    }

    res.status(200).json(updatedRestaurant);
};

// Export all these functions so the Router file (restaurantRoutes.js) 
// can import them and attach them to specific URLs.
module.exports = {
    getRestaurants,
    getRestaurantById,
    createRestaurant,
    updateRestaurant,
    deleteRestaurant,
    addReview
};