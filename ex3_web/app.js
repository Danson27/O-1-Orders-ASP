const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./src/data/db');

// Connect to the database
connectDB();



const userRoutes = require('./src/routes/userRoutes');
const tokenRoutes = require('./src/routes/tokenRoutes');
const restaurantRoutes = require('./src/routes/restaurantRoutes');
const productRoutes = require('./src/routes/productRoutes');
const orderRoutes = require('./src/routes/orderRoutes');
const searchRoutes = require('./src/routes/searchRoutes');

const app = express();
app.use(cors());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
//  Disable ETag generation
app.disable('etag');

// Custom middleware to suppress the automatic Date header
app.use((req, res, next) => {
    res.sendDate = false;
    next();
});

// Express runs on 3000 to safely bridge with C++ on 8080
const PORT = 3000; 

// Allows the server to read JSON from request body
app.use(express.json());

// Simple check that server is alive
app.get('/', (req, res) => {
  res.json({ message: 'Recommendation web server is running' });
});

app.use('/api/users', userRoutes);
app.use('/api/tokens', tokenRoutes);
app.use('/api/restaurants', restaurantRoutes);

// products are under restaurants:
// /api/restaurants/:id/products
app.use('/api/restaurants', productRoutes);

app.use('/api/orders', orderRoutes);

// search route:
// /api/search/:query
app.use('/api/search', searchRoutes);

// If no route matched
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}...`);
});