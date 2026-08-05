/**
 * AI Service (Frontend)
 * ------------------------------------------------------------
 * Client-side API wrapper for DocMind AI.
 * - Uses fetch() with auth token support
 * - Talks to backend which routes between Gemini and Ollama
 * - Automatic fallback: backend tries Gemini first, falls back to Ollama if offline
 */

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000/api';

// Token storage helpers
const TOKEN_KEY = 'docmind_token';
const REFRESH_KEY = 'docmind_refresh_token';
const USER_KEY = 'docmind_user';

export const authStorage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  getRefreshToken: () => localStorage.getItem(REFRESH_KEY),
  getUser: () => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  setTokens: (accessToken: string, refreshToken: string) => {
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_KEY, refreshToken);
  },
  setUser: (user: any) => {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
  },
  isAuthenticated: () => !!localStorage.getItem(TOKEN_KEY),
};

/**
 * Generic API request helper with auth + error handling
 */
async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = authStorage.getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${BACKEND_URL}${endpoint}`, {
      ...options,
      headers,
    });

    // Handle token expiry - try refresh once
    if (res.status === 401 && authStorage.getRefreshToken()) {
      const refreshed = await refreshToken();
      if (refreshed) {
        // Retry the request with new token
        return apiRequest<T>(endpoint, options);
      }
      authStorage.clear();
      throw new Error('Session expired. Please login again.');
    }

    let data: any = null;
    try {
      data = await res.json();
    } catch {
      // Non-JSON response
    }

    if (!res.ok) {
      const errorMsg = data?.error || data?.message || `Request failed with status ${res.status}`;
      throw new Error(errorMsg);
    }

    return data as T;
  } catch (err: any) {
    // Network errors
    const msg = err?.message ? String(err.message) : String(err);
    if (/ECONNREFUSED|Failed to fetch|fetch failed|NetworkError|Network request failed/i.test(msg)) {
      throw new Error('Backend is unavailable. Please check your connection.');
    }
    throw err instanceof Error ? err : new Error(msg);
  }
}

/**
 * Refresh the access token using the refresh token
 */
async function refreshToken(): Promise<boolean> {
  try {
    const refreshToken = authStorage.getRefreshToken();
    const res = await fetch(`${BACKEND_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    const data = await res.json();
    if (data?.success && data?.accessToken) {
      authStorage.setTokens(data.accessToken, data.refreshToken || refreshToken);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

// ============================================================
// Auth API
// ============================================================

export const authApi = {
  register: (name: string, email: string, password: string) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email: string, password: string) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    apiRequest('/auth/logout', { method: 'POST' }),

  getMe: () =>
    apiRequest('/auth/me'),

  updateSettings: (settings: any) =>
    apiRequest('/auth/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),
};

// ============================================================
// AI API
// ============================================================

export interface ChatResponse {
  success: boolean;
  response: string;
  provider: string;
  model: string;
  isFallback: boolean;
  processingTimeMs: number;
}

/**
 * Sends a message to the backend AI endpoint.
 * Backend automatically routes between Gemini and Ollama.
 */
export async function sendMessage(message: string, provider?: string): Promise<string> {
  if (typeof message !== 'string' || !message.trim()) {
    throw new Error('Message must be a non-empty string');
  }

  const data = await apiRequest<ChatResponse>('/chat', {
    method: 'POST',
    body: JSON.stringify({ message, provider }),
  });

  return data.response ?? '';
}

/**
 * Chat with document context
 */
export async function sendMessageWithContext(message: string, documentContext: string, provider?: string): Promise<ChatResponse> {
  if (typeof message !== 'string' || !message.trim()) {
    throw new Error('Message must be a non-empty string');
  }

  return apiRequest<ChatResponse>('/chat', {
    method: 'POST',
    body: JSON.stringify({ message, documentContext, provider }),
  });
}

/**
 * Check available AI providers
 */
export async function checkAIProviders() {
  try {
    const data = await apiRequest<{ success: boolean; providers: { gemini: boolean; ollama: boolean; any: boolean } }>('/ai/providers');
    return data.providers;
  } catch {
    return { gemini: false, ollama: false, any: false };
  }
}

/**
 * Generate quiz from text
 */
export async function generateQuiz(text: string, title: string, documentId?: string, provider?: string) {
  const data = await apiRequest('/ai/generate-quiz', {
    method: 'POST',
    body: JSON.stringify({ text, title, documentId, provider }),
  });
  return data.data;
}

/**
 * Generate flashcards from text
 */
export async function generateFlashcards(text: string, title: string, documentId?: string, provider?: string) {
  const data = await apiRequest('/ai/generate-flashcards', {
    method: 'POST',
    body: JSON.stringify({ text, title, documentId, provider }),
  });
  return data.data;
}

/**
 * Generate mind map from text
 */
export async function generateMindMap(text: string, title: string, documentId?: string, provider?: string) {
  const data = await apiRequest('/ai/generate-mindmap', {
    method: 'POST',
    body: JSON.stringify({ text, title, documentId, provider }),
  });
  return data.data;
}

/**
 * Generate audio recap script
 */
export async function generateAudioRecap(text: string, title: string, documentId?: string, provider?: string) {
  const data = await apiRequest('/ai/generate-recap', {
    method: 'POST',
    body: JSON.stringify({ text, title, documentId, provider }),
  });
  return data.data;
}

/**
 * Generate quick revise session
 */
export async function generateQuickRevise(text: string, title: string, documentId?: string, provider?: string) {
  const data = await apiRequest('/ai/generate-quick-revise', {
    method: 'POST',
    body: JSON.stringify({ text, title, documentId, provider }),
  });
  return data.data;
}

/**
 * Generate diagram (Mermaid)
 */
export async function generateDiagram(text: string, diagramType: string, documentId?: string, provider?: string) {
  const data = await apiRequest('/ai/generate-diagram', {
    method: 'POST',
    body: JSON.stringify({ text, diagramType, documentId, provider }),
  });
  return data.data;
}

/**
 * Generate content from image
 */
export async function generateFromImage(prompt: string, imageBase64: string, mimeType: string) {
  const data = await apiRequest('/ai/generate-from-image', {
    method: 'POST',
    body: JSON.stringify({ prompt, imageBase64, mimeType }),
  });
  return data.data;
}

export default {
  sendMessage,
  sendMessageWithContext,
  checkAIProviders,
  generateQuiz,
  generateFlashcards,
  generateMindMap,
  generateAudioRecap,
  generateQuickRevise,
  generateDiagram,
  generateFromImage,
};
