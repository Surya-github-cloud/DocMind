# DocMind Backend

This folder contains the backend scaffold for the DocMind MERN stack migration.

## What is included (current prototype)
- Express server (ES Modules)
- CORS enabled
- JSON body parsing
- `GET /health` endpoint
- `POST /api/chat` placeholder endpoint
- MVC-style structure (routes/controllers/services/middleware)

## Planned extensions (later)
- Gemini/RAG endpoint proxying
- Ollama integration (server-side)
- Vector DB (ChromaDB) + embeddings
- Speech-to-text (Whisper)
- Text-to-speech (Piper)

## Run locally
```bash
cd backend
npm install
npm run dev
```

Server runs on:
- http://localhost:5000/health

