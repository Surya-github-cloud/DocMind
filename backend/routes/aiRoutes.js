/**
 * AI Routes
 * ------------------------------------------------------------
 * MVC routing layer.
 * Routes are thin and delegate to controllers.
 */

import { healthController, chatController } from '../controllers/aiController.js';

import { Router } from 'express';

const router = Router();

// Health endpoint
router.get('/health', healthController);

// Placeholder chat endpoint (no AI logic yet)
router.post('/api/chat', chatController);

export default router;

