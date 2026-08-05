/**
 * DocMind Database Seeder
 * ------------------------------------------------------------
 * Creates demo users so you can log in immediately.
 *
 * Usage:
 *   node seed.js          # seed demo users
 *   node seed.js --clean  # wipe + reseed
 *
 * Demo Accounts:
 *   demo@docmind.app   /  demo1234   (AI Provider: Gemini)
 *   ollama@docmind.app /  ollama1234 (AI Provider: Ollama)
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import { config } from './config/config.js';

dotenv.config();

const demoUsers = [
  {
    name: 'Demo User',
    email: 'demo@docmind.app',
    password: 'demo1234',
    settings: {
      language: 'English',
      notifications: true,
      autoSave: true,
      studyReminders: false,
      aiProvider: 'gemini',
      ollamaEndpoint: 'http://localhost:11434',
    },
  },
  {
    name: 'Ollama User',
    email: 'ollama@docmind.app',
    password: 'ollama1234',
    settings: {
      language: 'English',
      notifications: true,
      autoSave: true,
      studyReminders: false,
      aiProvider: 'ollama',
      ollamaEndpoint: 'http://localhost:11434',
    },
  },
  {
    name: 'Test Student',
    email: 'test@docmind.app',
    password: 'test1234',
    settings: {
      language: 'English',
      notifications: false,
      autoSave: true,
      studyReminders: true,
      aiProvider: 'gemini',
      ollamaEndpoint: 'http://localhost:11434',
    },
  },
];

async function seed() {
  try {
    await mongoose.connect(config.MONGODB_URI);
    console.log(`[Seeder] Connected to MongoDB: ${config.MONGODB_URI}`);

    const clean = process.argv.includes('--clean');
    if (clean) {
      await User.deleteMany({});
      console.log('[Seeder] Cleared existing users');
    }

    let created = 0;
    for (const demo of demoUsers) {
      const existing = await User.findOne({ email: demo.email });
      if (existing) {
        console.log(`[Seeder] Skipped (already exists): ${demo.email}`);
        continue;
      }

      // Pass plain password — the model's pre('save') hook will hash it
      await User.create({
        name: demo.name,
        email: demo.email,
        password: demo.password,
        settings: demo.settings,
      });
      created++;
      console.log(`[Seeder] Created: ${demo.email}`);
    }

    console.log(`\n[Seeder] Done. ${created} user(s) created.`);
    console.log('\n============================================');
    console.log('  DEMO LOGIN CREDENTIALS');
    console.log('============================================');
    console.log('  Email:    demo@docmind.app');
    console.log('  Password: demo1234');
    console.log('  ----------------------------------------');
    console.log('  Email:    ollama@docmind.app');
    console.log('  Password: ollama1234');
    console.log('  ----------------------------------------');
    console.log('  Email:    test@docmind.app');
    console.log('  Password: test1234');
    console.log('============================================');
  } catch (err) {
    console.error('[Seeder] Error:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();

