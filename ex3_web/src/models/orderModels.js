let nextOrderId = 1;
// Import the centralized db.js file to access the db.orders array
const db = require('../data/db');

function getAllOrders(){
    return db.orders;
}

function createOrder(orderData){
    const newOrder={
        id: String(nextOrderId++),
       /* 
        * The Spread Operator (...) "unzips" the req.body object. 
        * If orderData is { restaurantId: "942", items: ["Spicy Tuna"], total: 45 },
        * this safely dumps all those contents directly into this new object.
        * It saves us from having to manually map every single field like:
        * restaurantId: orderData.restaurantId, total: orderData.total, etc.
        */
        ...orderData, 
        status: orderData.status || 'pending',
        createdAt: new Date().toISOString()
    }
    db.orders.push(newOrder);
    return newOrder;
}

function getOrderById(orderId) {
    const order = db.orders.find(o => o.id === orderId);
    // return order, but if order does not exist, return null
    return order || null;
}

function updateOrder(orderId, updatedFields) {
    const orderIndex = db.orders.findIndex(o => o.id === orderId);
    if (orderIndex === -1) {
        return null;
    } 
    /*
     * The "Safe Merge" pattern using double spread operators.
     * 1. ...db.orders[orderIndex]: First, we copy all existing data (like id and items) 
     * so they aren't accidentally deleted during the update.
     * 2. ...updatedFields: Second, we drop in the incoming data. 
     * Because of the JavaScript "Last In, Wins" rule for objects, any overlapping 
     * keys (like status) will safely overwrite the old ones, while leaving the 
     * rest of the order perfectly intact.
     */
    db.orders[orderIndex] = {
        ...db.orders[orderIndex],
        ...updatedFields
    };

    return db.orders[orderIndex];
}

function deleteOrder(orderId) {
    const orderIndex = db.orders.findIndex(o => o.id === orderId);
    // Tells the controller to send a 404
    if (orderIndex === -1) {
        return null;
    } 
    // remove exaclty one element at the found index
    db.orders.splice(orderIndex, 1);
    // Tells the controller to send a 204 No Content
    return true;
}

module.exports = {
  getAllOrders,
  createOrder,
  getOrderById,
  updateOrder,
  deleteOrder
};