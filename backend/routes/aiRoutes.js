/**
 * AI Routes
 * ------------------------------------------------------------
 * Dedicated endpoints for each AI feature.
 * Each route uses the smart router (Gemini → Ollama fallback).
 */

import { Router } from 'express';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import * as aiController from '../controllers/aiController.js';

const router = Router();

// Health check (no auth required)
router.get('/health', aiController.healthCheck);

// ---- AI Generation Routes (auth required) ----

// Chat with AI
router.post('/chat', optionalAuth, aiController.chat);

// Generate quiz from document text
router.post('/ai/generate-quiz', authenticate, aiController.generateQuiz);

// Generate flashcards from document text
router.post('/ai/generate-flashcards', authenticate, aiController.generateFlashcards);

// Generate mind map from document text
router.post('/ai/generate-mindmap', authenticate, aiController.generateMindMap);

// Generate audio recap script
router.post('/ai/generate-recap', authenticate, aiController.generateAudioRecap);

// Generate quick revise session
router.post('/ai/generate-quick-revise', authenticate, aiController.generateQuickRevise);

// Generate mermaid diagram
router.post('/ai/generate-diagram', authenticate, aiController.generateDiagram);

// Generate content from image
router.post('/ai/generate-from-image', authenticate, aiController.generateFromImage);

// Generate QA pairs
router.post('/ai/generate-qa', authenticate, aiController.generateQA);

// ---- AI Provider Status ----
router.get('/ai/providers', authenticate, aiController.checkProviders);

export default router;

