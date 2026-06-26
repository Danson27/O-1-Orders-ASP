const Restaurant = require('../models/restaurantModels');

async function searchAll(req, res) {
    try {
        const { query } = req.params;

        if (!query) {
            return res.status(400).json({ error: 'Search query is required' });
        }

        const regex = new RegExp(query, 'i'); // Case-insensitive search

        const restaurants = await Restaurant.find({
            $or: [
                { name: regex },
                { address: regex }
            ]
        });

        const restWithProducts = await Restaurant.find({
            'products': {
                $elemMatch: {
                    $or: [
                        { name: regex },
                        { description: regex }
                    ]
                }
            }
        });

        let matchedRestaurants = [...restaurants];
        let matchedProducts = [];
        restaurantWithProducts.forEach(rest => {
            const filtered = rest.products.filter(p =>
                (p.name && regex.test(p.name)) ||
                (p.description && regex.test(p.description))
            );
            matchedProducts.push(...filtered);
        });
    } catch (error) {
        console.error("Error during search:", error);
        res.status(500).json({ error: 'Internal server error' });

    }
}

module.exports = {
    searchAll
};  

