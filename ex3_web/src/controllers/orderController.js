const Order = require('../models/orderModels'); 
const User = require('../models/userModels');

const getAllUserOrders = async (req, res) => {
    try {
        const userId = req.headers['user-id'];
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized: Missing user-id header' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // THE ROLE CHECK: Admins get the master list, Customers get only theirs
        if (user.role === 'admin') {
            const allOrders = await Order.find({});
            return res.status(200).json(allOrders);
        } else {
            // Mongoose handles the filtering directly at the database level!
            const userOrders = await Order.find({ userId: userId });
            return res.status(200).json(userOrders);
        }
    } catch (error) {
        console.error("Error fetching orders:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
}

const createOrder = async (req, res) => {
    try {
        const userId = req.headers['user-id'];
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized: Missing user-id header' });
        }

        const incomingData = req.body;

        const finalOrderData = {
            userId: userId,
            ...incomingData
        };

        const newOrder = new Order(finalOrderData);
        await newOrder.save();

        return res.status(201)
                  .location('/api/orders/' + newOrder._id)
                  .send();
    } catch (error) {
        console.error("Error creating order:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
}

const getOrderById = async (req, res) => {
    try {
        const userId = req.headers['user-id'];
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized: Missing user-id header' });
        }

        const id = req.params.id;
        const order = await Order.findById(id);

        // Crucial Mongoose conversion: order.userId.toString()
        if (!order || order.userId.toString() !== String(userId)) {
            return res.status(404).json({ error: 'Order not found' });
        }

        res.status(200).json(order);
    } catch (error) {
        // Catches poorly formatted ObjectIds
        res.status(404).json({ error: 'Order not found' });
    }
}

const updateOrder = async (req, res) => {
    try {
        const userId = req.headers['user-id'];
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized: Missing user-id header' });
        }

        const id = req.params.id;
        const updatedFields = req.body;

        // Fetch the user to check if they are an admin
        const currentUser = await User.findById(userId);
        const existingOrder = await Order.findById(id);

        // Security Check: Does it exist? Does it belong to this user OR are they an admin?
        const isOwner = existingOrder && existingOrder.userId.toString() === String(userId);
        const isAdmin = currentUser && currentUser.role === 'admin';

        if (!existingOrder || (!isOwner && !isAdmin)) {
            return res.status(404).json({ error: 'Order not found or unauthorized' });
        }

        const updatedOrder = await Order.findByIdAndUpdate(id, updatedFields, { new: true });

        res.status(200).json(updatedOrder);
    } catch (error) {
        console.error("Error updating order:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
}

const deleteOrder = async (req, res) => {
    try {
        const userId = req.headers['user-id'];
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized: Missing user-id header' });
        }
        
        const orderId = req.params.id;
        
        // Fetch the existing order first to check ownership
        const existingOrder = await Order.findById(orderId);

        // Security Check: Proves it exists AND belongs to the user
        if (!existingOrder || existingOrder.userId.toString() !== String(userId)) {
            return res.status(404).json({ error: 'Order not found' });
        }

        // Since it passed the check above, we can safely delete it
        await Order.findByIdAndDelete(orderId);

        res.status(204).send(); 
    } catch (error) {
        console.error("Error deleting order:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = {
  createOrder,
  getAllUserOrders,
  getOrderById,
  updateOrder,
  deleteOrder
};