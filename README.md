# 📚 DocMind — AI-Powered Learning Assistant

> **Version:** 0.1.0 (Prototype → Production Migration)  
> **Stack:** MERN (MongoDB, Express, React, Node)  
> **AI Provider:** Gemini 2.5 Flash / Ollama (local)  
> **Status:** Frontend prototype complete — Backend & Full-Stack integration in progress

<p align="center">
  <a href="https://github.com/Surya-github-cloud/DocMind">
    <img src="https://img.shields.io/github/stars/Surya-github-cloud/DocMind?style=for-the-badge&logo=github" alt="GitHub stars"/>
  </a>
  <a href="https://github.com/Surya-github-cloud/DocMind">
    <img src="https://img.shields.io/github/forks/Surya-github-cloud/DocMind?style=for-the-badge&logo=github" alt="GitHub forks"/>
  </a>
  <a href="https://github.com/Surya-github-cloud/DocMind/blob/main/LICENSE">
    <img src="https://img.shields.io/github/license/Surya-github-cloud/DocMind?style=for-the-badge" alt="License"/>
  </a>
  <a href="https://github.com/Surya-github-cloud/DocMind/issues">
    <img src="https://img.shields.io/github/issues/Surya-github-cloud/DocMind?style=for-the-badge" alt="GitHub issues"/>
  </a>
  <a href="https://github.com/Surya-github-cloud/DocMind">
    <img src="https://img.shields.io/github/last-commit/Surya-github-cloud/DocMind/main?style=for-the-badge" alt="Last commit"/>
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react" alt="React"/>
  <img src="https://img.shields.io/badge/TypeScript-5.8-blue?style=flat-square&logo=typescript" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Express-4.19-green?style=flat-square&logo=express" alt="Express"/>
  <img src="https://img.shields.io/badge/MongoDB-9.x-green?style=flat-square&logo=mongodb" alt="MongoDB"/>
  <img src="https://img.shields.io/badge/Vite-6-purple?style=flat-square&logo=vite" alt="Vite"/>
  <img src="https://img.shields.io/badge/Gemini-2.5%20Flash-blue?style=flat-square&logo=google" alt="Gemini"/>
</p>

---

## 📦 Repository

| Attribute | Detail |
|-----------|--------|
| **GitHub Repository** | [Surya-github-cloud/DocMind](https://github.com/Surya-github-cloud/DocMind) |
| **Clone URL** | `https://github.com/Surya-github-cloud/DocMind.git` |
| **Default Branch** | `main` |
| **Author** | [Surya-github-cloud](https://github.com/Surya-github-cloud) |
| **License** | MIT |

---

## 🧠 What is DocMind?

DocMind is an **AI-powered learning platform** designed to help students and professionals transform documents into interactive study materials. Instead of just reading PDFs, DocMind lets you:

- 📄 **Upload documents** (PDF, DOCX, TXT, images)
- 💬 **Chat with an AI tutor** grounded in your documents (RAG-powered)
- 📝 **Generate quizzes** with scoring and attempt tracking
- 🃏 **Create flashcards** from document content
- 🗺️ **Build mind maps** for visual learning
- 🎧 **Generate audio recaps** (podcast-style summaries)
- 🔄 **Quick Revise** — simplified explanations of complex topics
- 📊 **Track study analytics** and reading progress
- 🎯 **Pomodoro timer** for focused study sessions
- 👥 **Collaborate in study groups**
- 🔍 **PDF Q&A** — ask questions directly about PDF content
- 🎨 **Visual AI** — generate diagrams and visualizations

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                   Frontend (React + Vite)                │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│  │  26+     │ │ AIChat   │ │Dashboard │ │Documents │   │
│  │Components│ │ QuizGen  │ │Flashcards│ │ MindMap  │   │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │
│                    ↕ HTTP/REST API                       │
├─────────────────────────────────────────────────────────┤
│                   Backend (Express.js)                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│  │  Routes  │ │Controllers│ │ Services │ │Middleware│   │
│  │  Auth    │ │ Document  │ │ AI/Ollama│ │ RAG      │   │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │
│                    ↕ Mongoose ODM                        │
├─────────────────────────────────────────────────────────┤
│                   MongoDB (Atlas / Local)                │
│  7 Core Collections (document-centric design)           │
└─────────────────────────────────────────────────────────┘
                          ↕
┌─────────────────────────────────────────────────────────┐
│               AI Providers (External)                    │
│  Google Gemini API  │  Ollama (Local)  │  Future: RAG   │
└─────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
docmind/
│
├── 📂 frontend/                    # React + Vite (current root)
│   ├── App.tsx                     # Main app component with routing
│   ├── index.tsx                   # Entry point
│   ├── index.html                  # HTML template (Tailwind CDN)
│   ├── types.ts                    # Shared TypeScript interfaces
│   ├── vite.config.ts              # Vite config + env injection
│   ├── tsconfig.json               # TypeScript configuration
│   │
│   ├── 📂 components/              # 26 React components
│   │   ├── AIChat.tsx              # AI chat with document grounding
│   │   ├── QuizGenerator.tsx       # Multi-choice quiz engine
│   │   ├── Flashcards.tsx          # Flashcard viewer with flip animation
│   │   ├── MindMapGenerator.tsx    # Interactive mind map renderer
│   │   ├── AudioRecapGenerator.tsx # Podcast-style recap player
│   │   ├── QuickRevise.tsx         # Simplified explanations
│   │   ├── DocumentsHub.tsx        # Document manager + upload
│   │   ├── PdfViewer.tsx           # In-app PDF viewer
│   │   ├── PDFQA.tsx               # PDF Q&A interface
│   │   ├── Dashboard.tsx           # User dashboard overview
│   │   ├── History.tsx             # Cross-feature activity history
│   │   ├── StudyNotes.tsx          # User-created notes
│   │   ├── StudyGroups.tsx         # Collaborative groups
│   │   ├── Settings.tsx            # App preferences
│   │   ├── Sidebar.tsx             # Navigation sidebar
│   │   ├── LoginPage.tsx           # Authentication UI
│   │   ├── SignUpPage.tsx          # Registration UI
│   │   ├── PomodoroTimer.tsx       # Study timer
│   │   ├── GlobalPomodoroDisplay.tsx
│   │   ├── PomodoroContext.tsx     # Pomodoro state management
│   │   ├── ConceptVisualizer.tsx   # Visual concept explainer
│   │   ├── VisualAI.tsx            # Image analysis AI
│   │   ├── YouTubeView.tsx         # YouTube learning assistant
│   │   ├── AIDiagramMaker.tsx      # Mermaid diagram generator
│   │   ├── VoiceChatVisualizer.tsx # Voice interaction UI
│   │   └── InteractiveCharacter.tsx # Animated assistant
│   │
│   ├── 📂 services/                # Frontend API integrations
│   │   ├── geminiService.ts        # Direct Gemini SDK integration
│   │   ├── aiService.ts            # Backend API client (fetch)
│   │   └── ragService.ts          # Client-side pseudo-RAG engine
│   │
│   ├── 📂 public/                  # Static assets
│   └── package.json
│
├── 📂 backend/                     # Node.js + Express
│   ├── server.js                   # Express entry point
│   ├── package.json                # Backend dependencies
│   │
│   ├── 📂 config/
│   │   └── config.js               # Central env config
│   │
│   ├── 📂 routes/
│   │   └── aiRoutes.js             # API route definitions
│   │
│   ├── 📂 controllers/
│   │   └── aiController.js         # Request handlers
│   │
│   ├── 📂 services/
│   │   └── ollamaService.js        # Ollama API wrapper
│   │
│   └── 📂 middleware/
│       └── errorHandler.js         # Central error handling
│
├── .env.example                    # Environment template
├── .gitignore                      # Git ignore rules
└── README.md                       # You are here
```

---

## 🗄️ MongoDB Database Design (7 Collections)

The database follows a **document-centric architecture** — every AI feature originates from a document.

| Collection | Purpose | Key Relationships |
|-----------|---------|-------------------|
| **users** | Authentication, profile, settings (embedded) | Parent of all collections |
| **documents** | Uploaded file metadata + extracted text | Referenced by ai_generations, chats |
| **ai_generations** | **ALL** AI-generated content (unified) | userId, documentId, type discriminator |
| **quiz_attempts** | User quiz scores and answers | References ai_generations |
| **chats** | AI chat sessions with embedded messages | userId, optional documentId |
| **bookmarks** | Cross-entity bookmarking (polymorphic) | userId, targetType, targetId |
| **activity_events** | Event-sourced analytics | userId, eventType |

> **Key design decision:** Instead of one collection per AI feature (quizzes, flashcards, mind maps, etc.), all AI-generated content lives in a single `ai_generations` collection with a `type` discriminator. This makes adding new AI features trivial — no new collections, routes, or indexes needed.

---

## 🤖 AI Pipeline

### Current State (Prototype)
```
User types question
       ↓
React Component (AIChat.tsx)
       ↓
geminiService.ts (direct Gemini API call — client-side)
  OR  aiService.ts (→ Express backend → Ollama)
       ↓
AI Response rendered in chat UI
```

### Target Production Pipeline (with RAG)
```
User uploads document
       ↓
Express receives file → extracts text → stores in MongoDB
       ↓
Document text chunked + embedded → stored in vector index
       ↓
User asks a question
       ↓
Frontend → Express API → RAG Service
       ↓
Retrieve relevant chunks from vector DB
       ↓
Augment prompt with retrieved context
       ↓
Send to AI (Gemini / Ollama)
       ↓
Response → stored in ai_generations → returned to frontend
```

---

## 🔐 Authentication Flow (Planned)

```
User registers
       ↓
POST /api/auth/register → bcrypt(password) → MongoDB users
       ↓
JWT issued (access + refresh token)
       ↓
Protected routes check JWT middleware
       ↓
Refresh tokens stored in Redis (or separate collection)
```

---

## 📡 API Endpoints (Planned)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | ❌ | User registration |
| POST | /api/auth/login | ❌ | User login |
| POST | /api/auth/refresh | ❌ | Refresh JWT |
| GET | /api/documents | ✅ | List user documents |
| POST | /api/documents/upload | ✅ | Upload file |
| GET | /api/documents/:id | ✅ | Get document + content |
| POST | /api/ai/generate | ✅ | Generate from document |
| GET | /api/ai/generations | ✅ | List all AI content |
| GET | /api/ai/generations/:type | ✅ | Filter by type (quiz, flashcard...) |
| POST | /api/chat | ✅ | Send chat message |
| GET | /api/chat/sessions | ✅ | List chat sessions |
| GET | /api/chats/:id | ✅ | Get chat with messages |
| POST | /api/quizzes/:id/attempt | ✅ | Submit quiz attempt |
| POST | /api/bookmarks | ✅ | Add bookmark |
| GET | /api/analytics/dashboard | ✅ | Dashboard data |
| GET | /api/health | ❌ | Health check |

---

## 🎨 Theme & UI

- **Light mode:** Beige/amber tones (`#EDE0D6` background, `#fbbf24` primary)
- **Dark mode:** Material Design dark (`#121212` background)
- **Font:** Inter (Google Fonts)
- **Styling:** Tailwind CSS (CDN-based, no build step)
- **Icons:** Lucide React
- **Animations:** CSS keyframes (fadeIn, card hover effects)

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend Framework** | React 19.1 + TypeScript | UI components |
| **Build Tool** | Vite 6 | Dev server + bundling |
| **Styling** | Tailwind CSS (CDN) | Responsive design |
| **Icons** | Lucide React | UI icons |
| **Backend** | Express.js 4.19 | REST API server |
| **Database** | MongoDB (Atlas/Local) | Data persistence |
| **ODM** | Mongoose (planned) | Schema + queries |
| **Auth** | JWT (planned) | Authentication |
| **AI (Cloud)** | Google Gemini 2.5 Flash | Text generation |
| **AI (Local)** | Ollama (Qwen 2.5:7b) | Offline AI |
| **RAG** | Client-side pseudo-RAG → Production Vector DB | Context retrieval |
| **PDF** | pdfjs-dist 5.4 | PDF rendering |
| **Diagrams** | Mermaid.js | Diagram generation |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Gemini API key (for cloud AI) OR Ollama (for local AI)

### Installation

```bash
# Clone the repository
git clone https://github.com/Surya-github-cloud/DocMind.git
cd docmind

# Frontend setup
npm install
cp .env.example .env
# Edit .env → add your GEMINI_API_KEY

# Backend setup
cd backend
npm install
cd ..

# Run both
npm run dev    # Frontend on port 5173
cd backend && npm run dev  # Backend on port 5000
```

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GEMINI_API_KEY` | Yes* | — | Google Gemini API key |
| `PORT` | No | 5000 | Backend server port |
| `OLLAMA_BASE_URL` | No | http://localhost:11434 | Local Ollama endpoint |

*\*Required if using Gemini. Optional if using local Ollama.*

---

## 📊 Project Status & Roadmap

| Phase | Status | Description |
|-------|--------|-------------|
| ✅ Frontend Prototype | **Complete** | 26 React components with mock data |
| ✅ Backend Scaffold | **Complete** | Express server, basic routes, Ollama service |
| 🔄 Phase 1: Database | **In Progress** | MongoDB schema design |
| ⏳ Phase 2: Auth | **Planned** | JWT authentication, registration |
| ⏳ Phase 3: API | **Planned** | Full REST API for all features |
| ⏳ Phase 4: RAG | **Planned** | Vector embeddings, chunk retrieval |
| ⏳ Phase 5: Production | **Planned** | File storage (S3), CI/CD, monitoring |

### Phase Details

#### Phase 1 — Database Foundation
- [ ] Implement Mongoose schemas for 7 collections
- [ ] Set up MongoDB Atlas connection
- [ ] Create seed scripts for development data
- [ ] Add compound indexes for query performance

#### Phase 2 — Authentication & User Management
- [ ] JWT access + refresh token flow
- [ ] bcrypt password hashing
- [ ] Auth middleware (protected routes)
- [ ] Registration, login, logout, profile endpoints

#### Phase 3 — Core API & Data Migration
- [ ] Document upload + text extraction pipeline
- [ ] CRUD for documents, ai_generations, bookmarks
- [ ] Quiz attempt tracking with scoring
- [ ] Chat session persistence
- [ ] Activity event logging
- [ ] Replace all mock data with backend API calls

#### Phase 4 — Production AI + RAG
- [ ] Move Gemini API calls to backend (secure keys)
- [ ] Implement semantic chunking
- [ ] Embedding generation + vector search
- [ ] RAG pipeline: query → retrieve → augment → generate
- [ ] Streaming responses for chat

#### Phase 5 — Production Readiness
- [ ] AWS S3 for file storage
- [ ] Rate limiting, input validation, sanitization
- [ ] Error monitoring (Sentry)
- [ ] Docker containerization
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Automated test suite

---

## 📄 License

MIT License — see `LICENSE` file for details.

---

## 👨‍💻 Author

Built by [Surya-github-cloud](https://github.com/Surya-github-cloud)

---

> *"Turning documents into knowledge — one AI feature at a time."*
