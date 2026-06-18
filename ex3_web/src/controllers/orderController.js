const Orders = require('../models/orderModels')
const userModel = require('../models/userModels');

const getAllUserOrders = (req, res) => {
    const userId = req.headers['user-id'];
    if (!userId) {
        return res.status(401).json({ error: 'Unauthorized: Missing user-id header' });
    }

    const allOrders = Orders.getAllOrders();
    const user = userModel.findUserById(userId);
    // THE ROLE CHECK: Admins get the master list, Customers get only theirs
    if (user && user.role === 'admin') {
        return res.status(200).json(allOrders);
    } else {
        const userOrders = allOrders.filter(order => String(order.userId) === String(userId));
        return res.status(200).json(userOrders);
    }
}

const createOrder = (req, res) => {
    const userId = req.headers['user-id'];
    if (!userId) {
        return res.status(401).json({ error: 'Unauthorized: Missing user-id header' });
    }

    const incomingData = req.body;

    const finalOrderData = {
        userId: userId,
        ...incomingData
    };

    const newOrder = Orders.createOrder(finalOrderData);

    return res.status(201)
              .location('/api/orders/' + newOrder.id)
              .send();
}

const getOrderById = (req, res) => {

    const userId = req.headers['user-id'];

    if (!userId) {
        return res.status(401).json({ error: 'Unauthorized: Missing user-id header' });
    }
    const id = req.params.id;
    const order = Orders.getOrderById(id);
    if (!order || order.userId !== userId) {
        return res.status(404).json({ error: 'Order not found' });
    }
    res.status(200).json(order);
}

const updateOrder = (req, res) => {
    const userId = req.headers['user-id'];

    if (!userId) {
        return res.status(401).json({ error: 'Unauthorized: Missing user-id header' });
    }
    const id = req.params.id;
    const updatedFields = req.body;

    const existingOrder = Orders.getOrderById(id);

    // Security Check: Does it exist? Does it belong to this user?
    if (!existingOrder || existingOrder.userId !== userId) {
        return res.status(404).json({ error: 'Order not found' });
    }

    const updatedOrder = Orders.updateOrder(id, updatedFields);

    res.status(200).json(updatedOrder);
}

const deleteOrder = (req, res) => {
    const userId = req.headers['user-id'];

    if (!userId) {
        return res.status(401).json({ error: 'Unauthorized: Missing user-id header' });
    }
    
    const orderId = req.params.id;
    
    // Fetch the existing order first to check ownership
    const existingOrder = Orders.getOrderById(orderId);

    // Security Check: Proves it exists AND belongs to the user
    if (!existingOrder || existingOrder.userId !== userId) {
        return res.status(404).json({ error: 'Order not found' });
    }

    // Since it passed the check above, we can safely delete it
    Orders.deleteOrder(orderId);

    res.status(204).send(); 
};

module.exports = {
  createOrder,
  getAllUserOrders,
  getOrderById,
  updateOrder,
  deleteOrder
};