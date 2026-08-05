/**
 * AI Router Service
 * ------------------------------------------------------------
 * Smart fallback routing: tries Gemini first, falls back to Ollama.
 * Strategy:
 *   1. Try Gemini (cloud) - needs internet
 *   2. If Gemini fails due to network → fallback to Ollama (local)
 *   3. If both fail → throw clear error
 *
 * This enables "use both at same time - if net is off use Ollama"
 */

import { config } from '../config/config.js';
import * as ollamaService from './ollamaService.js';
import * as geminiService from './geminiService.js';

/**
 * Route an AI request to the best available provider.
 * 
 * @param {Object} options
 * @param {string} options.prompt - The prompt to send
 * @param {string} options.preferredProvider - 'gemini' | 'ollama' (user's setting)
 * @param {Object} [options.schema] - JSON schema for structured output (Gemini only)
 * @param {string} [options.model] - Model override for Ollama
 * @returns {Promise<{response: string, provider: string, model: string}>}
 */
export async function routeAIRequest({ prompt, preferredProvider = 'gemini', schema = null, model = null }) {
  const errors = [];
  const startTime = Date.now();

  // Strategy 1: Try the preferred provider first
  try {
    if (preferredProvider === 'gemini' && geminiService.isGeminiAvailable()) {
      const hasInternet = await geminiService.checkInternetConnectivity();
      if (hasInternet) {
        console.log('[AI Router] Trying Gemini (preferred)...');
        const result = await geminiService.generateStructured(prompt, schema);
        const response = typeof result === 'string' ? result : JSON.stringify(result);
        return {
          response,
          provider: 'gemini',
          model: 'gemini-2.5-flash',
          processingTimeMs: Date.now() - startTime,
        };
      } else {
        console.log('[AI Router] No internet. Skipping Gemini.');
        throw new Error('No internet connection');
      }
    }

    if (preferredProvider === 'ollama') {
      console.log('[AI Router] Trying Ollama (preferred)...');
      const ollamaUp = await ollamaService.checkOllama();
      if (ollamaUp) {
        const result = await ollamaService.generateWithOllama({
          model: model || config.OLLAMA_MODEL,
          prompt,
        });
        return {
          response: result.response || '',
          provider: 'ollama',
          model: model || config.OLLAMA_MODEL,
          processingTimeMs: Date.now() - startTime,
        };
      }
      throw new Error('Ollama is not available');
    }
  } catch (err) {
    errors.push(`${preferredProvider}: ${err.message}`);
    console.log(`[AI Router] ${preferredProvider} failed:`, err.message);
  }

  // Strategy 2: Fallback to the other provider
  try {
    if (preferredProvider === 'gemini') {
      // Gemini was preferred but failed → try Ollama
      console.log('[AI Router] Falling back to Ollama...');
      const ollamaUp = await ollamaService.checkOllama();
      if (ollamaUp) {
        const result = await ollamaService.generateWithOllama({
          model: model || config.OLLAMA_MODEL,
          prompt,
        });
        return {
          response: result.response || '',
          provider: 'ollama',
          model: model || config.OLLAMA_MODEL,
          isFallback: true,
          processingTimeMs: Date.now() - startTime,
        };
      }
      throw new Error('Ollama is not available');
    } else {
      // Ollama was preferred but failed → try Gemini
      console.log('[AI Router] Falling back to Gemini...');
      if (geminiService.isGeminiAvailable()) {
        const hasInternet = await geminiService.checkInternetConnectivity();
        if (hasInternet) {
          const result = await geminiService.generateStructured(prompt, schema);
          const response = typeof result === 'string' ? result : JSON.stringify(result);
          return {
            response,
            provider: 'gemini',
            model: 'gemini-2.5-flash',
            isFallback: true,
            processingTimeMs: Date.now() - startTime,
          };
        }
        throw new Error('No internet connection for Gemini');
      }
      throw new Error('Gemini is not configured. Set GEMINI_API_KEY.');
    }
  } catch (err2) {
    errors.push(`fallback: ${err2.message}`);
  }

  // Both providers failed
  throw new Error(
    `AI providers unavailable. Attempted:\n` +
    errors.map((e, i) => `  ${i + 1}. ${e}`).join('\n')
  );
}

/**
 * Route a text-only generation request (for chat)
 */
export async function routeChatRequest({ message, preferredProvider = 'gemini', systemPrompt = null }) {
  const fullPrompt = systemPrompt
    ? `${systemPrompt}\n\nUser: ${message}`
    : message;

  return routeAIRequest({
    prompt: fullPrompt,
    preferredProvider,
    schema: null,
  });
}

/**
 * Check if any AI provider is available
 */
export async function isAnyAIProviderAvailable() {
  const ollamaUp = await ollamaService.checkOllama();
  const geminiUp = geminiService.isGeminiAvailable();
  return { gemini: geminiUp, ollama: ollamaUp, any: geminiUp || ollamaUp };
}

export default {
  routeAIRequest,
  routeChatRequest,
  isAnyAIProviderAvailable,
};

