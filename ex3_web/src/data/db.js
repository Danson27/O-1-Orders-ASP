// 
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // We use the Docker service name 'mongo' as the host.
    // 'o1orders' is the name of the database that will be created automatically.
    const mongoURI = process.env.MONGO_URI || 'mongodb://mongo:27017/o1orders';
    
    const conn = await mongoose.connect(mongoURI);

    console.log(`MongoDB Connected Successfully: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    
    // If the database fails to connect, we kill the Node server process.
    // 1 means exit with failure.
    process.exit(1);
  }
};

module.exports = connectDB;