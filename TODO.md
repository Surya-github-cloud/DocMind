# DocMind — Master TODO

## ✅ COMPLETED

### Backend Infrastructure
- [x] Mongoose models: User, Document, AIGeneration, QuizAttempt, Chat
- [x] JWT auth middleware: authenticate, optionalAuth, generateTokens
- [x] Auth routes: register, login, refresh, logout, me, settings
- [x] AI routes: 8 dedicated endpoints (chat, quiz, flashcards, mindmap, recap, quick-revise, diagram, qa)
- [x] AI Router Service: smart Gemini→Ollama fallback
- [x] Server-side Gemini service (key hidden from browser)
- [x] Ollama service: retry logic, higher token limits (4096), reduced timeout (120s)
- [x] Central config with env validation
- [x] Package.json with all deps (mongoose, bcryptjs, jwt, compression, helmet, rate-limit, etc.)
- [x] Server.js with CORS, compression, helmet, rate limiting, updated routes

### Frontend Updates
- [x] aiService.ts: auth API (register, login, refresh, getUser), auth storage, generateQuiz, generateFlashcards, generateMindMap, generateChat
- [x] LoginPage.tsx: real auth with error handling, loading states
- [x] SignUpPage.tsx: real auth with validation, loading states
- [x] App.tsx: persistent auth from localStorage, settings from user profile, auth.clear on logout

### Issues Identified (42 total)
- [x] Created comprehensive issues report (CRITICAL: 6, HIGH: 9, MEDIUM: 9, LOW: 8)

## 🔄 IN PROGRESS
- [ ] Update Flashcards.tsx to use backend API
- [ ] Update AudioRecapGenerator.tsx to use backend API
- [ ] Update AIChat.tsx to use backend API
- [ ] Update QuickRevise.tsx to use backend API
- [ ] Update remaining components (MindMapGenerator, AIDiagramMaker, etc.)

## 📋 REMAINING
- [ ] Error boundary components for each feature
- [ ] Offline fallback / error states
- [ ] Skeleton loaders
- [ ] PDF text extraction endpoint
- [ ] MongoDB connection + seed scripts
- [ ] .env.example file
- [ ] TypeScript strict mode
- [ ] Unit tests (ragService, ollamaService)
- [ ] Docker setup
- [ ] CI/CD pipeline

