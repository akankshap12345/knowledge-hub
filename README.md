# Knowledge Hub
### AI-Powered Lecture and Meeting Intelligence Platform

> Upload audio/video recordings of lectures or meetings and get instant transcripts, AI-generated notes, meeting minutes, and a RAG-powered personal assistant — all in a secure, user-isolated environment.

---

## Table of Contents
1. [Architecture Overview](#architecture)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Prerequisites](#prerequisites)
5. [Installation — Manual](#installation-manual)
6. [Installation — Docker](#installation-docker)
7. [Environment Variables](#environment-variables)
8. [Database Schema](#database-schema)
9. [API Documentation](#api-documentation)
10. [Feature Guide](#feature-guide)
11. [RAG Pipeline](#rag-pipeline)

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     React Frontend                       │
│  Dashboard | Upload | Workspace | History | Profile      │
└─────────────────────┬───────────────────────────────────┘
                      │ REST API (JWT)
┌─────────────────────▼───────────────────────────────────┐
│                  FastAPI Backend                          │
│  Auth | Upload | Transcription | AI | RAG | Chat         │
└───────┬──────────────┬──────────────────┬───────────────┘
        │              │                  │
   ┌────▼────┐   ┌─────▼──────┐   ┌──────▼──────┐
   │  MySQL  │   │  ChromaDB  │   │ OpenAI APIs │
   │  (data) │   │ (vectors)  │   │ Whisper+GPT │
   └─────────┘   └────────────┘   └─────────────┘
```

### Request Flow
```
Audio/Video Upload
      ↓
[FastAPI] Save file → DB record (pending)
      ↓ Background Task
[Whisper] Transcribe → Transcript saved
      ↓
[GPT-4o-mini] Generate lecture notes OR meeting minutes
      ↓
[ChromaDB] Chunk transcript → Embed → Index
      ↓
Status: completed  →  User sees workspace

RAG Chat Query:
  User question → Embed → ChromaDB retrieval → GPT-4 answer with sources
```

---

## Tech Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| Frontend    | React 18, Vite, Tailwind CSS       |
| State       | Zustand, TanStack Query            |
| Backend     | FastAPI, Python 3.11               |
| Auth        | JWT (python-jose), bcrypt          |
| Database    | MySQL 8                            |
| ORM         | SQLAlchemy 2                       |
| Speech-to-Text | OpenAI Whisper                  |
| AI Analysis | GPT-4o-mini (OpenAI)               |
| Embeddings  | text-embedding-3-small (OpenAI)    |
| Vector Store| ChromaDB                           |
| RAG         | Custom pipeline (no LangChain dep) |
| File Upload | aiofiles + multipart               |
| Video       | ffmpeg (audio extraction)          |
| Containers  | Docker + Docker Compose            |

---

## Project Structure

```
knowledge-hub/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/
│   │   │       ├── auth.py          # Register, login, profile
│   │   │       ├── uploads.py       # File upload, status, delete
│   │   │       ├── chat.py          # RAG Q&A, session management
│   │   │       ├── dashboard.py     # Stats + recent items
│   │   │       └── history.py       # Lectures/meetings history
│   │   ├── core/
│   │   │   ├── config.py            # Settings (pydantic-settings)
│   │   │   └── security.py          # JWT, password hashing
│   │   ├── db/
│   │   │   └── session.py           # SQLAlchemy engine + get_db
│   │   ├── models/                  # ORM models (7 tables)
│   │   ├── schemas/                 # Pydantic v2 schemas
│   │   ├── services/
│   │   │   ├── transcription.py     # Whisper speech-to-text
│   │   │   ├── ai_service.py        # GPT lecture + meeting analysis
│   │   │   ├── rag_service.py       # Chunking, embeddings, ChromaDB, Q&A
│   │   │   ├── file_service.py      # Upload validation + storage
│   │   │   └── processing.py        # Orchestration pipeline
│   │   └── main.py                  # FastAPI app entry
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/AppLayout.jsx # Sidebar + outlet
│   │   │   ├── workspace/
│   │   │   │   ├── LectureWorkspace.jsx
│   │   │   │   └── MeetingWorkspace.jsx
│   │   │   ├── chat/ChatPanel.jsx   # RAG chat UI
│   │   │   └── common/ProcessingStatus.jsx
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── UploadPage.jsx
│   │   │   ├── WorkspacePage.jsx
│   │   │   ├── HistoryPage.jsx
│   │   │   └── ProfilePage.jsx
│   │   ├── services/api.js          # Axios + all API calls
│   │   ├── store/authStore.js       # Zustand auth state
│   │   ├── styles/globals.css       # Tailwind + design system
│   │   └── utils/helpers.js
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── Dockerfile
├── scripts/
│   └── schema.sql                   # Complete MySQL schema
├── docker-compose.yml
└── README.md
```

---

## Prerequisites

- Python 3.11+
- Node.js 20+
- MySQL 8.0+
- ffmpeg (for video files): `sudo apt install ffmpeg` / `brew install ffmpeg`
- OpenAI API key (for Whisper transcription, GPT-4o-mini, embeddings)

---

## Installation — Manual

### 1. Clone and set up environment

```bash
git clone <repo-url>
cd knowledge-hub
```

### 2. Create MySQL database

```bash
mysql -u root -p < scripts/schema.sql
```

### 3. Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env — fill in SECRET_KEY, DATABASE_URL, OPENAI_API_KEY

uvicorn app.main:app --reload --port 8000
```

### 4. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env

npm run dev    # Starts on http://localhost:3000
```

### 5. Verify

- Frontend: http://localhost:3000
- API docs: http://localhost:8000/api/docs
- Health: http://localhost:8000/health

---

## Installation — Docker

```bash
# Copy and configure backend env
cp backend/.env.example backend/.env
# Edit backend/.env — set SECRET_KEY and OPENAI_API_KEY
# DATABASE_URL and REDIS_URL are overridden by docker-compose

docker-compose up --build
```

Services:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/api/docs

---

## Environment Variables

### Backend `.env`

| Variable | Required | Description |
|---|---|---|
| `SECRET_KEY` | ✅ | JWT signing secret (32+ chars) |
| `DATABASE_URL` | ✅ | MySQL connection string |
| `OPENAI_API_KEY` | ✅ | OpenAI API key |
| `WHISPER_MODEL` | | `tiny/base/small/medium/large` (default: `base`) |
| `UPLOAD_DIR` | | Where to store uploads (default: `./uploads`) |
| `MAX_FILE_SIZE_MB` | | Max upload size (default: `500`) |
| `CHROMA_PERSIST_DIR` | | ChromaDB storage dir (default: `./chroma_db`) |
| `CORS_ORIGINS` | | Comma-separated allowed origins |

> **Whisper model sizes:** `tiny` is fastest (less accurate); `large` is slowest (most accurate). For production use `small` or `medium`.

---

## Database Schema

### Tables

| Table | Description |
|---|---|
| `users` | Accounts — email, name, hashed password |
| `user_profiles` | Bio, org, role, language preference |
| `uploads` | File metadata, type (lecture/meeting), processing status |
| `transcripts` | Full transcript text, language, word count |
| `lecture_notes` | All AI lecture outputs (JSON + text fields) |
| `meeting_minutes` | All AI meeting outputs (JSON + text fields) |
| `chat_sessions` | RAG chat sessions per upload |
| `chat_messages` | Individual Q&A messages with source citations |

All tables use `utf8mb4` charset, proper foreign keys with `ON DELETE CASCADE`, and indexes on all join/filter columns.

---

## API Documentation

Interactive docs available at: **http://localhost:8000/api/docs**

### Authentication

All protected routes require:
```
Authorization: Bearer <access_token>
```

### Endpoints

#### Auth
| Method | Path | Description |
|---|---|---|
| POST | `/api/v1/auth/register` | Create account, returns JWT |
| POST | `/api/v1/auth/login` | Login, returns JWT |
| GET | `/api/v1/auth/me` | Get current user + profile |
| PUT | `/api/v1/auth/profile` | Update profile |
| PUT | `/api/v1/auth/password` | Change password |

#### Uploads
| Method | Path | Description |
|---|---|---|
| POST | `/api/v1/uploads` | Upload file (multipart) |
| GET | `/api/v1/uploads` | List uploads (paginated, searchable) |
| GET | `/api/v1/uploads/{id}` | Get upload with transcript + notes |
| GET | `/api/v1/uploads/{id}/status` | Poll processing status |
| DELETE | `/api/v1/uploads/{id}` | Delete upload + all data |

**Upload request (multipart/form-data):**
```
file: <binary>
title: "Database Normalization - Week 4"
upload_type: lecture | meeting
language_choice: auto | en | hi
```

#### Chat / RAG
| Method | Path | Description |
|---|---|---|
| POST | `/api/v1/chat/ask/{upload_id}` | Ask a question about an upload |
| GET | `/api/v1/chat/sessions` | List chat sessions |
| GET | `/api/v1/chat/sessions/{id}` | Get full session with messages |
| DELETE | `/api/v1/chat/sessions/{id}` | Delete session |

**Ask request:**
```json
{
  "question": "What was discussed about database indexing?",
  "session_id": null
}
```

**Answer response:**
```json
{
  "answer": "The professor explained that indexes...",
  "session_id": 42,
  "message_id": 87,
  "sources": [
    { "content": "...", "relevance_score": 0.91, "chunk_index": 5 }
  ]
}
```

#### Dashboard
| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/dashboard` | Stats + recent uploads + recent chats |

#### History
| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/history/lectures` | Lecture history (search, pagination) |
| GET | `/api/v1/history/meetings` | Meeting history (search, pagination) |

---

## Feature Guide

### Lecture Mode — AI Outputs

When a lecture file is uploaded, the system generates:

| Output | Description |
|---|---|
| **Transcript** | Full verbatim transcription |
| **Short Summary** | 3-5 sentence overview |
| **Detailed Summary** | Comprehensive coverage of all topics |
| **Topic-wise Notes** | Collapsible notes per topic |
| **Key Topics** | Tag list of main subjects covered |
| **Important Concepts** | Concept + explanation pairs |
| **Important Definitions** | Term + definition from lecture |
| **Important Points** | Numbered key takeaways |
| **Study Notes** | Structured for exam preparation |
| **Revision Notes** | Quick-review bullet format |

### Meeting Mode — AI Outputs

| Output | Description |
|---|---|
| **Transcript** | Full verbatim transcription |
| **Meeting Summary** | 3-5 sentence executive summary |
| **Formal Minutes** | Professional structured minutes |
| **Key Decisions** | Extracted agreements and conclusions |
| **Action Items** | Task + assignee + deadline |
| **Follow-up Tasks** | Items needing follow-up |
| **Discussion Topics** | Topic + summary pairs |
| **Deadlines Detected** | All mentioned dates/deadlines |
| **Attendees** | Names mentioned in recording |

---

## RAG Pipeline

```
1. CHUNKING
   Transcript → sentence-aware chunks (500 words, 100-word overlap)

2. EMBEDDING
   Each chunk → OpenAI text-embedding-3-small → 1536-dim vector

3. INDEXING
   Vectors stored in ChromaDB under collection: user_{id}_upload_{id}
   Each user has fully isolated collections

4. RETRIEVAL
   User question → embed → cosine similarity search → top-5 chunks

5. GENERATION
   System prompt: "Answer only from provided context"
   Context: retrieved chunks with chunk indices
   Model: GPT-4o-mini (temperature=0.1)
   
6. GROUNDING
   If no relevant chunks found → "not found in uploaded content"
   Source chunks returned with relevance scores
   Never fabricates — strictly grounded
```

### Example Questions
- *"What did the professor explain about recursion?"*
- *"Who was assigned the backend development task?"*
- *"What were the deadlines mentioned in the meeting?"*
- *"Explain the concept of normalization as taught in the lecture"*

---

## Security

- Passwords hashed with bcrypt (cost factor 12)
- JWT tokens expire after 24 hours (configurable)
- Every API endpoint verifies `user_id` ownership before returning data
- ChromaDB collections namespaced per user — complete data isolation
- File uploads stored in per-user directories
- SQL injection prevented via SQLAlchemy ORM parameterization
- File type validation on both extension and MIME type

---

## Development Notes

- Background processing uses FastAPI `BackgroundTasks` (single server). For production scale, replace with Celery + Redis workers.
- Whisper runs in-process; for large deployments, consider a dedicated transcription microservice.
- ChromaDB is file-based; for multi-instance deployments, switch to ChromaDB HTTP server or a managed vector DB (Pinecone, Weaviate).

---

*MSc Computer Applications Final Project — AI-Powered Lecture and Meeting Knowledge Hub*
