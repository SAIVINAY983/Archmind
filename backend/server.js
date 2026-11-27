const dns = require('dns');
// Fix Windows / c-ares DNS resolution for MongoDB Atlas SRV records
try {
  if (dns.setDefaultResultOrder) {
    dns.setDefaultResultOrder('ipv4first');
  }
  const currentServers = dns.getServers();
  if (currentServers.includes('127.0.0.1')) {
    dns.setServers(['8.8.8.8', '1.1.1.1', ...currentServers]);
  }
} catch (e) {
  // Fallback gracefully if custom DNS is prohibited
}

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);
app.use(express.json({ limit: '10mb' }));

// Health Check & Root Diagnostics
app.get('/', (req, res) => {
  res.send('ArchMind API is running...');
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    environment: process.env.NODE_ENV || 'production',
  });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/generate', require('./routes/generate'));
app.use('/api/architecture', require('./routes/architecture'));
app.use('/api/assistant', require('./routes/assistant'));
app.use('/api/developer', require('./routes/developer'));
app.use('/api/cloud', require('./routes/cloud'));

app.get('/', (req, res) => {
  res.send('ArchMind API is running...');
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('GLOBAL ERROR CAUGHT:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method
  });
  res.status(500).json({ 
    message: 'Internal Server Error', 
    error: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Start Server Immediately so localhost:5000 is always reachable
const server = app.listen(PORT, () => {
  console.log(`ArchMind Backend API is running on http://localhost:${PORT}`);
});

// Database Connection
if (!process.env.MONGO_URI) {
  console.warn('WARNING: MONGO_URI is not defined in .env! Database features will be unavailable.');
} else {
  mongoose
    .connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    })
    .then(() => {
      console.log('Successfully connected to MongoDB');
    })
    .catch((err) => {
      console.error('MongoDB connection error:', err.message);
      console.error('Tip: If using MongoDB Atlas, ensure your current IP is whitelisted in Atlas Network Access (or set to 0.0.0.0/0), or check DNS connectivity for mongodb+srv://.');
    });
}
