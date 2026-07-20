/**
 * AI Controller
 * ------------------------------------------------------------
 * Handles incoming requests for AI-related endpoints.
 * For now, these are placeholders.
 */

import { checkOllama, generateWithOllama } from '../services/ollamaService.js';

export const healthController = (req, res) => {
  return res.status(200).json({
    status: 'Backend Running'
  });
};

export const chatController = async (req, res, next) => {
  try {

    const { message } = req.body || {};

    // Basic validation
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: '"message" is required and must be a non-empty string'
      });
    }

    // Check if Ollama is available.
    const ollamaUp = await checkOllama();
    if (!ollamaUp) {
      return res.status(503).json({
        success: false,
        error: 'Ollama server not available'
      });
    }

    // Use the requested model.
    const model = 'qwen2.5:7b';

    // Forward to Ollama (no streaming yet).
    const ollamaResult = await generateWithOllama({
      model,
      prompt: message
    });

    return res.status(200).json({
      success: true,
      response: ollamaResult?.response ?? ''
    });
  } catch (err) {
    next(err);
  }
};


