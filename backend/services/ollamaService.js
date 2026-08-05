/**
 * Ollama Service
 * ------------------------------------------------------------
 * Server-side wrapper around the local Ollama REST API.
 * Updated with:
 * - Higher token limits (4096)
 * - Reduced timeout (120s)
 * - Retry logic with exponential backoff
 * - Better error handling
 */

import axios from 'axios';
import { config } from '../config/config.js';

const OLLAMA_BASE_URL = config.OLLAMA_BASE_URL;
const DEFAULT_TIMEOUT_MS = config.OLLAMA_TIMEOUT_MS;
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000;

/**
 * Check if Ollama is reachable with retry.
 */
export async function checkOllama(retries = 1) {
  for (let i = 0; i <= retries; i++) {
    try {
      await axios.get(`${OLLAMA_BASE_URL}/api/tags`, { timeout: 3000 });
      return true;
    } catch (e) {
      if (i < retries) {
        await new Promise(r => setTimeout(r, RETRY_DELAY_MS));
        continue;
      }
      return false;
    }
  }
  return false;
}

/**
 * Wait for Ollama to be ready (model loading)
 */
export async function waitForOllama(maxWaitMs = 60000) {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    if (await checkOllama(0)) return true;
    await new Promise(r => setTimeout(r, 2000));
  }
  return false;
}

/**
 * Generate a response from Ollama with retry logic.
 */
export async function generateWithOllama({ model, prompt }, retries = MAX_RETRIES) {
  const requestStart = Date.now();
  const effectiveModel = model || config.OLLAMA_MODEL;
  console.log(`[ollama] request start - model=${effectiveModel}`);

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await axios.post(
        `${OLLAMA_BASE_URL}/api/generate`,
        {
          model: effectiveModel,
          prompt,
          stream: false,
          options: {
            num_predict: 4096,
            temperature: 0.7,
            top_p: 0.9,
          }
        },
        {
          timeout: DEFAULT_TIMEOUT_MS,
          timeoutErrorMessage: `Ollama request timed out after ${DEFAULT_TIMEOUT_MS}ms`,
        }
      );

      const totalMs = Date.now() - requestStart;
      console.log(`[ollama] request finish - model=${effectiveModel} - totalMs=${totalMs}`);

      if (!res?.data) {
        throw new Error('Malformed Ollama response');
      }
      if (typeof res.data.response !== 'string') {
        throw new Error('Malformed Ollama response: missing `response` string');
      }

      return res.data;
    } catch (e) {
      const msg = e?.message ? String(e.message) : String(e);
      const totalMs = Date.now() - requestStart;

      if (attempt < retries && (
        /timeout|ECONNREFUSED|ECONNRESET|network|Failed to fetch/i.test(msg)
      )) {
        console.log(`[ollama] retry ${attempt + 1}/${retries} after ${msg}`);
        await new Promise(r => setTimeout(r, RETRY_DELAY_MS * (attempt + 1)));
        continue;
      }

      // Map to user-friendly errors
      if (/timeout/i.test(msg)) {
        throw new Error(`Ollama timeout after ${DEFAULT_TIMEOUT_MS}ms`);
      }
      if (/(404|not found|model not found)/i.test(msg)) {
        throw new Error(`Ollama model not found: ${effectiveModel}. Run: ollama pull ${effectiveModel}`);
      }
      if (/ECONNREFUSED|ECONNRESET|Failed to fetch|network/i.test(msg)) {
        throw new Error('Ollama is unavailable. Make sure Ollama is running.');
      }
      if (/malformed/i.test(msg)) {
        throw new Error('Ollama returned an invalid response.');
      }

      console.error(`[ollama] error - model=${effectiveModel} - totalMs=${totalMs}`, e);
      throw e instanceof Error ? e : new Error(msg);
    }
  }
}

