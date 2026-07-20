import type { Document } from '../types';

function normalizeText(s: string) {
  return s
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^a-z0-9\s]/g, '');
}

function chunkText(text: string, maxChars = 1200): string[] {
  const cleaned = text.replace(/\r\n/g, '\n').trim();
  if (!cleaned) return [];

  // Prefer paragraph boundaries
  const paras = cleaned
    .split(/\n\s*\n+/g)
    .map(p => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = '';

  const pushCurrent = () => {
    if (current.trim()) {
      chunks.push(current.trim());
      current = '';
    }
  };

  for (const p of paras) {
    if ((current + (current ? '\n\n' : '') + p).length <= maxChars) {
      current += (current ? '\n\n' : '') + p;
    } else {
      // If paragraph itself is too large, hard-split
      if (p.length > maxChars) {
        pushCurrent();
        for (let i = 0; i < p.length; i += maxChars) {
          chunks.push(p.slice(i, i + maxChars));
        }
      } else {
        pushCurrent();
        current = p;
      }
    }
  }
  pushCurrent();
  return chunks;
}

function tokenize(s: string) {
  const n = normalizeText(s);
  return n.split(' ').map(t => t.trim()).filter(Boolean);
}

function scoreChunk(query: string, chunk: string) {
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return 0;

  const cTokens = new Set(tokenize(chunk));

  // Simple keyword overlap score
  let score = 0;
  for (const t of qTokens) {
    if (cTokens.has(t)) score += 1;
  }

  // Small bonus for longer overlap density
  const uniqueOverlap = qTokens.reduce((acc, t) => acc + (cTokens.has(t) ? 1 : 0), 0);
  score += uniqueOverlap * 0.1;

  return score;
}

export const ragService = {
  chunkText,

  retrieveRelevantChunks: (
    query: string,
    text: string,
    k: number = 4,
    maxCharsPerChunk: number = 1200
  ) => {
    const chunks = chunkText(text, maxCharsPerChunk);
    if (chunks.length === 0) return [];

    const scored = chunks
      .map(chunk => ({ chunk, score: scoreChunk(query, chunk) }))
      .sort((a, b) => b.score - a.score);

    // If nothing matches, return top-ish chunks to keep some context
    const top = scored.filter(s => s.score > 0).slice(0, k);
    if (top.length > 0) return top.map(x => x.chunk);
    return scored.slice(0, Math.min(k, scored.length)).map(x => x.chunk);
  },

  buildRagContext: (
    doc: Document | undefined,
    query: string,
    k: number = 4
  ) => {
    const content = (doc?.content || '').trim();
    if (!content) return '';

    const topChunks = ragService.retrieveRelevantChunks(query, content, k);
    if (topChunks.length === 0) return '';

    return topChunks
      .map((c, i) => `---CHUNK ${i + 1}---\n${c}`)
      .join('\n\n');
  }
};

