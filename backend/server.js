/**
 * DocMind Backend Server
 * ------------------------------------------------------------
 * Express entry point.
 * - Uses ES Modules ("type": "module")
 * - Enables CORS and express.json()
 * - Registers routes (health + placeholder chat)
 * - Uses centralized error handler
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import aiRoutes from './routes/aiRoutes.js';
import errorHandler from './middleware/errorHandler.js';
import { PORT } from './config/config.js';

dotenv.config();

const app = express();

// Enable CORS for local dev + production (configure as needed later)
app.use(
  cors({
    origin: true,
    credentials: true
  })
);

// Parse JSON request bodies
app.use(express.json({ limit: '2mb' }));

// API routes
app.use('/', aiRoutes);

// 404 handler (falls through to error handler)
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Centralized error handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`[DocMind Backend] Running on port ${PORT}`);
});

