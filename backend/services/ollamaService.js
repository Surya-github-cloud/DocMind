/**
 * Ollama Service (Placeholder)
 * ------------------------------------------------------------
 * This file intentionally does NOT connect to Ollama yet.
 * It exists to establish a clean extension point for later.
 */

// Example shape for future implementation:
// export async function generateWithOllama({ prompt, model }) { ... }

/**
 * Ollama Service
 * ------------------------------------------------------------
 * Provides a server-side wrapper around the local Ollama REST API.
 * - Does NOT implement streaming yet.
 * - Can be extended later for tool-calling, vision, embeddings, etc.
 */

import axios from 'axios';

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const DEFAULT_TIMEOUT_MS = 300000; // 5 minutes

/**
 * Check if Ollama is reachable.
 */
export async function checkOllama() {
  try {
    // /api/tags is lightweight.
    await axios.get(`${OLLAMA_BASE_URL}/api/tags`, { timeout: 2000 });
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Generate a response from Ollama.
 * @param {Object} params
 * @param {string} params.model - Ollama model name
 * @param {string} params.prompt - Prompt to send
 */
export async function generateWithOllama({ model, prompt }) {
  const requestStart = Date.now();
  console.log(`[ollama] request start - model=${model}`);

  const timeoutMs = DEFAULT_TIMEOUT_MS;

  try {
    // Ollama /api/generate returns { response: string, ... }
    // Configure generation options to support longer outputs (e.g. 10-question quizzes).
    const res = await axios.post(
      `${OLLAMA_BASE_URL}/api/generate`,
      {
        model,
        prompt,
        stream: false,
        options: {
          // Higher limits for long generations
          num_predict: 1024,
          // Keep defaults mostly safe; adjust as needed
          temperature: 0.7,
          top_p: 0.9,
          // @ts-ignore - Ollama may accept keep_alive; harmless if unsupported
          // keep_alive: '5m'
        }
      },
      {
        timeout: timeoutMs,
        // Prevent axios from retrying or altering timeouts.
        timeoutErrorMessage: `Ollama request timed out after ${timeoutMs}ms`
      }
    );

    const requestFinish = Date.now();
    const totalMs = requestFinish - requestStart;
    console.log(`[ollama] request finish - model=${model} - totalMs=${totalMs}`);

    if (!res?.data) {
      throw new Error('Malformed Ollama response');
    }

    // Ensure response shape is at least consistent with frontend expectations.
    // We must NOT change API response format.
    if (typeof res.data.response !== 'string') {
      throw new Error('Malformed Ollama response: missing `response` string');
    }

    return res.data;
  } catch (e) {
    const requestFinish = Date.now();
    const totalMs = requestFinish - requestStart;

    // Ollama unavailable
    const msg = e?.message ? String(e.message) : String(e);

    // timeout
    if (/timeout/i.test(msg)) {
      console.error(`[ollama] timeout - model=${model} - totalMs=${totalMs}`);
      throw new Error(`Ollama timeout after ${timeoutMs}ms`);
    }

    // model not found / 404 from ollama
    if (/(404|not found|model not found)/i.test(msg)) {
      console.error(`[ollama] model not found - model=${model} - totalMs=${totalMs}`);
      throw new Error(`Ollama model not found: ${model}`);
    }

    // Connection errors / refused
    if (/ECONNREFUSED|ECONNRESET|Failed to fetch|network/i.test(msg)) {
      console.error(`[ollama] unavailable - model=${model} - totalMs=${totalMs}`);
      throw new Error('Ollama is unavailable');
    }

    // malformed response
    if (/malformed/i.test(msg)) {
      console.error(`[ollama] malformed response - model=${model} - totalMs=${totalMs}`);
      throw new Error('Malformed Ollama response');
    }

    console.error(`[ollama] error - model=${model} - totalMs=${totalMs}`, e);
    throw e instanceof Error ? e : new Error(msg);
  }
}



