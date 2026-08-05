/**
 * AI Controller
 * ------------------------------------------------------------
 * Handles all AI-powered feature requests.
 * Uses the smart router (Gemini → Ollama fallback).
 * Saves generations to MongoDB via AIGeneration model.
 */

import * as aiRouter from '../services/aiRouterService.js';
import * as ollamaService from '../services/ollamaService.js';
import AIGeneration from '../models/AIGeneration.js';
import Chat from '../models/Chat.js';
import Document from '../models/Document.js';

/**
 * GET /api/health
 */
export const healthCheck = async (req, res) => {
  const providers = await aiRouter.isAnyAIProviderAvailable();
  res.json({
    success: true,
    status: 'running',
    version: '1.0.0',
    providers,
    timestamp: new Date().toISOString(),
  });
};

/**
 * GET /api/ai/providers
 */
export const checkProviders = async (req, res) => {
  const providers = await aiRouter.isAnyAIProviderAvailable();
  res.json({ success: true, providers });
};

/**
 * POST /api/chat
 * General AI chat with RAG context support
 */
export const chat = async (req, res, next) => {
  try {
    const { message, provider, documentContext, documentId } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: '"message" is required and must be a non-empty string',
      });
    }

    const preferredProvider = provider || req.user?.settings?.aiProvider || 'gemini';

    let systemPrompt = "You are a friendly and encouraging AI study assistant called DocMind. Keep responses clear, concise, and helpful.";

    if (documentContext) {
      systemPrompt += `\n\nWhen answering, use this document as your primary source:\n\n---DOCUMENT---\n${documentContext}\n---DOCUMENT---\n\nIf the document doesn't contain the answer, say so before giving a general response.`;
    } else if (documentId && req.userId) {
      try {
        const doc = await Document.findOne({ _id: documentId, userId: req.userId });
        if (doc?.content) {
          systemPrompt += `\n\nUse this document as context:\n\n---DOCUMENT---\n${doc.content.slice(0, 3000)}\n---DOCUMENT---`;
        }
      } catch (e) {
        // Silently fail
      }
    }

    const result = await aiRouter.routeChatRequest({
      message,
      preferredProvider,
      systemPrompt,
    });

    if (req.userId) {
      try {
        await Chat.findOneAndUpdate(
          { userId: req.userId, documentId: documentId || null },
          {
            $push: {
              messages: {
                $each: [
                  { role: 'user', content: message },
                  { role: 'assistant', content: result.response },
                ],
              },
            },
            $setOnInsert: { userId: req.userId, title: message.slice(0, 50) },
          },
          { upsert: true }
        );
      } catch (e) {
        console.warn('[Chat] Failed to save:', e.message);
      }
    }

    return res.json({
      success: true,
      response: result.response,
      provider: result.provider,
      model: result.model,
      isFallback: result.isFallback || false,
      processingTimeMs: result.processingTimeMs,
    });
  } catch (err) {
    next(err);
  }
};

async function generateAndSave({ userId, documentId, type, title, prompt, preferredProvider }) {
  const result = await aiRouter.routeAIRequest({
    prompt,
    preferredProvider: preferredProvider || 'gemini',
    schema: null,
  });

  let parsedContent = result.response;
  try {
    parsedContent = JSON.parse(result.response);
  } catch {
    // Keep as string if not JSON
  }

  const generation = await AIGeneration.create({
    userId,
    documentId: documentId || null,
    type,
    title: title || `${type} generated`,
    content: parsedContent,
    metadata: {
      model: result.model,
      provider: result.provider,
      processingTimeMs: result.processingTimeMs,
      isFallback: result.isFallback || false,
    },
  });

  return { generation, result };
}

function getProvider(req) {
  return req.body.provider || req.user?.settings?.aiProvider || 'gemini';
}

/**
 * POST /api/ai/generate-quiz
 */
export const generateQuiz = async (req, res, next) => {
  try {
    const { text, title, documentId } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, error: 'Text is required to generate a quiz.' });
    }

    const quizTitle = title || 'Generated Quiz';
    const prompt = `You are an expert quiz maker. Based on the following text, generate EXACTLY 10 multiple-choice questions for a quiz titled "${quizTitle}".

Each question must have exactly 4 options (A, B, C, D), one correct answer, and a brief explanation.

Return ONLY valid JSON in this exact format (no markdown, no backticks):
{
  "title": "${quizTitle}",
  "questions": [
    {
      "questionText": "Question here?",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": "A",
      "explanation": "Why A is correct."
    }
  ]
}

TEXT:
${text.slice(0, 5000)}`;

    const { generation } = await generateAndSave({
      userId: req.userId,
      documentId,
      type: 'quiz',
      title: quizTitle,
      prompt,
      preferredProvider: getProvider(req),
    });

    const data = typeof generation.content === 'string' ? JSON.parse(generation.content) : generation.content;
    res.json({ success: true, data, generationId: generation._id });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/ai/generate-flashcards
 */
export const generateFlashcards = async (req, res, next) => {
  try {
    const { text, title, documentId } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, error: 'Text is required to generate flashcards.' });
    }

    const flashTitle = title || 'Generated Flashcards';
    const prompt = `Based on the following text, generate a set of at least 10 flashcards titled "${flashTitle}".

Each flashcard needs:
- "front": a concise question
- "back": a concise answer (1-3 sentences)

Return ONLY valid JSON (no markdown):
{
  "title": "${flashTitle}",
  "cards": [{ "front": "Question?", "back": "Answer." }]
}

TEXT:
${text.slice(0, 5000)}`;

    const { generation } = await generateAndSave({
      userId: req.userId,
      documentId,
      type: 'flashcard',
      title: flashTitle,
      prompt,
      preferredProvider: getProvider(req),
    });

    const data = typeof generation.content === 'string' ? JSON.parse(generation.content) : generation.content;
    res.json({ success: true, data, generationId: generation._id });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/ai/generate-mindmap
 */
export const generateMindMap = async (req, res, next) => {
  try {
    const { text, title, documentId } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, error: 'Text is required to generate a mind map.' });
    }

    const mapTitle = title || 'Generated Mind Map';
    const prompt = `Create a hierarchical mind map from the text below. The root node text should be "${mapTitle}".

Each node must have: "id" (unique string), "text" (short label), "children" (array of nodes recursively).

Return ONLY valid JSON (no markdown):
{
  "title": "${mapTitle}",
  "root": { "id": "root", "text": "${mapTitle}", "children": [...] }
}

TEXT:
${text.slice(0, 4000)}`;

    const { generation } = await generateAndSave({
      userId: req.userId,
      documentId,
      type: 'mindmap',
      title: mapTitle,
      prompt,
      preferredProvider: getProvider(req),
    });

    const data = typeof generation.content === 'string' ? JSON.parse(generation.content) : generation.content;
    res.json({ success: true, data, generationId: generation._id });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/ai/generate-recap
 */
export const generateAudioRecap = async (req, res, next) => {
  try {
    const { text, title, documentId } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, error: 'Text is required to generate a recap.' });
    }

    const recapTitle = title || 'Generated Recap';
    const prompt = `Create a conversational podcast-style recap titled "${recapTitle}" between two hosts "Alex" and "Ben".

Include:
- "summary": 1-2 sentence overview
- "script": array of {"speaker": "Alex" or "Ben", "dialogue": "..."}

At least 10 dialogue lines.

Return ONLY valid JSON (no markdown):
{
  "title": "${recapTitle}",
  "summary": "Brief summary...",
  "script": [{ "speaker": "Alex", "dialogue": "..." }]
}

TEXT:
${text.slice(0, 4000)}`;

    const { generation } = await generateAndSave({
      userId: req.userId,
      documentId,
      type: 'recap',
      title: recapTitle,
      prompt,
      preferredProvider: getProvider(req),
    });

    const data = typeof generation.content === 'string' ? JSON.parse(generation.content) : generation.content;
    res.json({ success: true, data, generationId: generation._id });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/ai/generate-quick-revise
 */
export const generateQuickRevise = async (req, res, next) => {
  try {
    const { text, title, documentId } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, error: 'Text is required for quick revise.' });
    }

    const reviseTitle = title || 'Quick Revise';
    const prompt = `Create a Quick Revise session titled "${reviseTitle}" from the text.

For each key point, provide:
- "keyPoint": short name
- "simplifiedExplanation": ELI5-style (simple analogy)
- "detailedExplanation": comprehensive paragraph

Return ONLY valid JSON (no markdown):
{
  "title": "${reviseTitle}",
  "points": [
    { "keyPoint": "...", "simplifiedExplanation": "...", "detailedExplanation": "..." }
  ]
}

TEXT:
${text.slice(0, 4000)}`;

    const { generation } = await generateAndSave({
      userId: req.userId,
      documentId,
      type: 'quick_revise',
      title: reviseTitle,
      prompt,
      preferredProvider: getProvider(req),
    });

    const data = typeof generation.content === 'string' ? JSON.parse(generation.content) : generation.content;
    res.json({ success: true, data, generationId: generation._id });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/ai/generate-diagram
 */
export const generateDiagram = async (req, res, next) => {
  try {
    const { text, diagramType, documentId } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, error: 'Text is required to generate a diagram.' });
    }

    const type = diagramType || 'Flowchart';
    const prompt = `You are a Mermaid.js expert. Generate a "${type}" diagram from the text.
Return ONLY the raw Mermaid.js code (no markdown, no backticks, no explanation).

TEXT:
${text.slice(0, 3000)}`;

    const result = await aiRouter.routeAIRequest({
      prompt,
      preferredProvider: getProvider(req),
    });

    let code = result.response;
    const match = code.match(/```(?:mermaid)?\n?([\s\S]*?)```/);
    if (match) code = match[1].trim();

    if (req.userId) {
      await AIGeneration.create({
        userId: req.userId,
        documentId,
        type: 'diagram',
        title: `${type} Diagram`,
        content: { diagramType: type, mermaidCode: code },
        metadata: { provider: result.provider, model: result.model, processingTimeMs: result.processingTimeMs },
      });
    }

    res.json({ success: true, data: { diagramType: type, mermaidCode: code }, provider: result.provider });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/ai/generate-qa
 */
export const generateQA = async (req, res, next) => {
  try {
    const { text, type } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, error: 'Text is required to generate Q&A.' });
    }

    const qaType = type === 'long' ? 'long-answer' : 'short-answer';
    const count = qaType === 'long-answer' ? 3 : 5;
    const prompt = `Based on the following text, generate ${count} ${qaType} questions with answers.

Return ONLY valid JSON array:
[{ "question": "...", "answer": "..." }]

TEXT:
${text.slice(0, 4000)}`;

    const result = await aiRouter.routeAIRequest({
      prompt,
      preferredProvider: getProvider(req),
    });

    const data = typeof result.response === 'string' ? JSON.parse(result.response) : result.response;

    if (req.userId) {
      await AIGeneration.create({
        userId: req.userId,
        type: 'qa',
        title: `${qaType} Q&A`,
        content: data,
        metadata: { provider: result.provider, model: result.model },
      });
    }

    res.json({ success: true, data, provider: result.provider });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/ai/generate-from-image
 */
export const generateFromImage = async (req, res, next) => {
  try {
    const { prompt, imageBase64, mimeType } = req.body;
    if (!prompt || !imageBase64) {
      return res.status(400).json({ success: false, error: 'Prompt and image data are required.' });
    }

    try {
      const { generateWithImage } = await import('../services/geminiService.js');
      const response = await generateWithImage(prompt, imageBase64, mimeType || 'image/jpeg');
      return res.json({ success: true, data: response, provider: 'gemini' });
    } catch (e) {
      const result = await aiRouter.routeAIRequest({
        prompt: `Analyze this image: ${prompt}`,
        preferredProvider: 'ollama',
      });
      return res.json({ success: true, data: result.response, provider: 'ollama', isFallback: true });
    }
  } catch (err) {
    next(err);
  }
};
