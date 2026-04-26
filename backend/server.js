const dotenv = require('dotenv');

// Load environment variables FIRST — before any other require
dotenv.config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Connect to MongoDB
connectDB();

const app = express();

//  Middleware 
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//  Routes 
app.use('/api/auth',    require('./routes/auth'));
app.use('/api/pizzas',  require('./routes/pizza'));
app.use('/api/orders',  require('./routes/order'));


//  Health Check 
app.get('/', (req, res) => {
  res.json({ message: 'Pizza Management API is running!', status: 'OK' });
});

//  Global Error Handler 
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

//  Start Server 
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
