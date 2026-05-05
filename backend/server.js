require('dotenv').config();

const express = require('express');
const connectDB = require('./config/db');

const app = express();

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is alive' });
});

const PORT = process.env.PORT || 5001;

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

start();
