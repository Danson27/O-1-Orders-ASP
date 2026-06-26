const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Tells Mongoose this ID links to the users collection
        required: true
    },
    restaurantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant', // Tells Mongoose this ID links to the restaurants collection
        required: true
    },
    items: [{
        // Based on your old comments, it looks like you were passing arrays of strings.
        // If you are passing Product IDs instead, change this to String or mongoose.Schema.Types.ObjectId
        type: String, 
        required: true
    }],
    total: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        default: 'pending',
        // Optional: Using an enum enforces that a typo can't break your app's state machine
        enum: ['pending', 'preparing', 'delivering', 'delivered', 'cancelled'] 
    },
    createdAt: {
        type: Date,
        default: Date.now // Mongoose handles the timestamp automatically upon creation
    }
});

module.exports = mongoose.model('Order', orderSchema);