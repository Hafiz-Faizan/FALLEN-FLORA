require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

// Set default environment variables if not provided
if (!process.env.ADMIN_EMAIL) {
  process.env.ADMIN_EMAIL = 'fallennflora@gmail.com';
}

if (!process.env.ADMIN_PASSWORD) {
  process.env.ADMIN_PASSWORD = 'fallenflora';
}

if (!process.env.BOTANIST_INVITE_CODE) {
  // In production, you would generate a secure random code
  process.env.BOTANIST_INVITE_CODE = 'FLORABOTANIST2023';
}

// Import routes
const authRoutes = require('./src/routes/auth.routes');
const adminRoutes = require('./src/routes/admin.routes');

// Create Express app
const app = express();

// Middleware
app.use(helmet()); // Security headers
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174'], // Allow specific origins
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
})); // Enable CORS
app.use(morgan('dev')); // Logging
app.use(express.json()); // Parse JSON bodies

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// Health check route
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({
    message: 'Test endpoint is working!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Trefle API proxy endpoint
app.get('/api/trefle/*', async (req, res) => {
  try {
    const trefleUrl = `https://trefle.io/api/v1${req.path.replace('/api/trefle', '')}`;
    const queryParams = new URLSearchParams(req.query);
    queryParams.append('token', 'CKa-A5N_Oo942rvID17dMjnf4hTNpJ_LFTQEh3clNg0');
    
    const response = await fetch(`${trefleUrl}?${queryParams.toString()}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Trefle API proxy error:', error);
    res.status(500).json({ error: 'Failed to fetch from Trefle API' });
  }
});

// Add fetch polyfill for Node.js if needed
if (!global.fetch) {
  global.fetch = require('node-fetch');
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('Connected to MongoDB');
  
  // Start server
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
})
.catch((error) => {
  console.error('MongoDB connection error:', error);
  process.exit(1);
});