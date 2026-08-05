/**
 * Gemini Service (Server-Side)
 * ------------------------------------------------------------
 * All Gemini API calls now happen HERE, not in the frontend.
 * The API key stays server-side, never exposed to the browser.
 */
import { GoogleGenAI, Type } from '@google/genai';
import { config } from '../config/config.js';

let ai = null;
let geminiAvailable = false;

// Initialize Gemini if API key is available
if (config.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({ apiKey: config.GEMINI_API_KEY });
    geminiAvailable = true;
    console.log('[Gemini Service] Initialized successfully');
  } catch (error) {
    console.warn('[Gemini Service] Failed to initialize:', error.message);
  }
} else {
  console.warn('[Gemini Service] No GEMINI_API_KEY set. Gemini features disabled.');
}

export function isGeminiAvailable() {
  return geminiAvailable;
}

export async function generateStructured(prompt, schema) {
  if (!geminiAvailable || !ai) {
    throw new Error('Gemini is not available. Check GEMINI_API_KEY.');
  }
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: schema ? {
      responseMimeType: 'application/json',
      responseSchema: schema,
    } : undefined,
  });
  const text = response.text;
  if (!text) throw new Error('Empty response from Gemini');
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function generateText(prompt) {
  if (!geminiAvailable || !ai) {
    throw new Error('Gemini is not available. Check GEMINI_API_KEY.');
  }
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });
  return response.text || '';
}

export async function generateWithImage(prompt, imageBase64, mimeType) {
  if (!geminiAvailable || !ai) {
    throw new Error('Gemini is not available. Check GEMINI_API_KEY.');
  }
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        { inlineData: { mimeType, data: imageBase64 } },
        { text: prompt },
      ],
    },
  });
  return response.text || '';
}

export async function checkInternetConnectivity() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    await fetch('https://www.google.com/generate_204', {
      method: 'HEAD',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return true;
  } catch {
    return false;
  }
}

export default {
  isGeminiAvailable,
  generateStructured,
  generateText,
  generateWithImage,
  checkInternetConnectivity,
};
