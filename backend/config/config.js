/**
 * DocMind Central Configuration
 * ------------------------------------------------------------
 * All environment variables loaded and validated here.
 * Single source of truth for the entire backend.
 */

import dotenv from 'dotenv';
dotenv.config();

// Required env vars check
const required = ['JWT_SECRET'];
for (const key of required) {
  if (!process.env[key]) {
    console.warn(`[DocMind Config] Warning: ${key} is not set. Using default (insecure).`);
  }
}

export const config = {
  // Server
  PORT: process.env.PORT ? Number(process.env.PORT) : 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',

  // MongoDB
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/docmind',

  // JWT
  JWT_SECRET: process.env.JWT_SECRET || 'docmind-dev-secret-key-do-not-use-in-prod',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'docmind-dev-refresh-secret',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '30d',

  // Google Gemini AI
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',

  // Ollama (Local AI)
  OLLAMA_BASE_URL: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
  OLLAMA_MODEL: process.env.OLLAMA_MODEL || 'qwen2.5:7b',
  OLLAMA_TIMEOUT_MS: process.env.OLLAMA_TIMEOUT_MS ? Number(process.env.OLLAMA_TIMEOUT_MS) : 120000,

  // CORS
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
};

export const PORT = config.PORT;
export default config;
