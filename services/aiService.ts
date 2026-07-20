/**
 * AI Service (Frontend)
 * ------------------------------------------------------------
 * Reusable client-side API wrapper for DocMind AI.
 * - Uses fetch() only (no axios)
 * - Talks to the local backend endpoint that forwards to Ollama
 * - Does NOT stream responses yet
 */

const BACKEND_URL = 'http://localhost:5000';
const CHAT_ENDPOINT = '/api/chat';

/**
 * Sends a message to the backend AI endpoint and returns only the model response string.
 *
 * @param message - User prompt to send to the AI backend
 * @returns The AI response string
 * @throws Error when the backend is unavailable or returns an error response
 */
export async function sendMessage(message: string): Promise<string> {
  // Input validation to avoid sending empty prompts.
  if (typeof message !== 'string' || !message.trim()) {
    throw new Error('Message must be a non-empty string');
  }

  const url = `${BACKEND_URL}${CHAT_ENDPOINT}`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      // Matches the backend contract.
      body: JSON.stringify({ message })
    });

    // If backend returns non-2xx, attempt to parse error body.
    if (!res.ok) {
      let errBody: any = null;
      try {
        errBody = await res.json();
      } catch {
        // ignore JSON parse errors
      }

      const backendError = errBody?.error || errBody?.message;
      throw new Error(backendError || `Backend request failed with status ${res.status}`);
    }

    // Expected response shape:
    // { success: true, response: "..." }
    const data: any = await res.json();

    if (!data?.success) {
      // If backend indicates failure, surface its error.
      throw new Error(data?.error || 'AI request failed');
    }

    return data?.response ?? '';
  } catch (err: any) {
    // Standardize backend-unavailable errors.
    const msg = err?.message ? String(err.message) : String(err);

    // Most common: connection refused / fetch failed.
    if (/ECONNREFUSED|Failed to fetch|fetch failed|NetworkError/i.test(msg)) {
      throw new Error('AI backend is unavailable');
    }

    throw err instanceof Error ? err : new Error(msg);
  }
}

