/**
 * DocMind Backend Server
 * ------------------------------------------------------------
 * Express entry point with:
 * - Proper route mounting under /api
 * - MongoDB connection via Mongoose
 * - JWT authentication middleware
 * - Smart AI routing (Gemini → Ollama fallback)
 * - CORS, compression, helmet security
 * - Rate limiting
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import compression from 'compression';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import aiRoutes from './routes/aiRoutes.js';
import authRoutes from './routes/authRoutes.js';
import errorHandler from './middleware/errorHandler.js';
import { config, PORT } from './config/config.js';

dotenv.config();

const app = express();

// ============================================================
// Security Middleware
// ============================================================

// Helmet for security headers
app.use(helmet({ contentSecurityPolicy: false }));

// CORS - locked to specific origin in production
app.use(cors({
  origin: config.CORS_ORIGIN.split(',').map(s => s.trim()),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { success: false, message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Stricter rate limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many auth attempts, please try again later.' },
});
app.use('/api/auth/', authLimiter);

// ============================================================
// Body Parsing & Compression
// ============================================================

app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ============================================================
// Database Connection
// ============================================================

async function connectDB() {
  try {
    await mongoose.connect(config.MONGODB_URI);
    console.log(`[DocMind DB] Connected to MongoDB at ${config.MONGODB_URI}`);
  } catch (err) {
    console.warn(`[DocMind DB] MongoDB connection failed: ${err.message}`);
    console.warn('[DocMind DB] Running without database. Data will not persist.');
    // Don't crash - allow running without DB for development
  }
}
connectDB();

// ============================================================
// API Routes
// ============================================================

// Health check at root level (no auth)
app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Mount all routes under /api
app.use('/api', aiRoutes);
app.use('/api/auth', authRoutes);

// ============================================================
// 404 & Error Handling
// ============================================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use(errorHandler);

// ============================================================
// Start Server
// ============================================================

app.listen(PORT, () => {
  console.log(`[DocMind Backend] Running on port ${PORT}`);
  console.log(`[DocMind Backend] Environment: ${config.NODE_ENV}`);
  console.log(`[DocMind Backend] CORS origin: ${config.CORS_ORIGIN}`);
  console.log(`[DocMind Backend] Health check: http://localhost:${PORT}/api/health`);
});

export default app;
