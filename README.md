# LY Chat - DeepSeek Powered Q&A System

A ChatGPT-like conversational AI system powered by DeepSeek, featuring dual-mode (chat + reasoning), real-time streaming responses, and a sci-fi particle UI.

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 15 + React 19 + TypeScript |
| Styling | Tailwind CSS v4 + CSS Variables + Dark Glass UI |
| State | Zustand |
| Markdown | react-markdown + remark-gfm |
| LLM SDK | OpenAI SDK (DeepSeek compatible) |
| Backend | Python FastAPI + Uvicorn |

## Project Structure

```
ly-chat/
├── app/
│   ├── api/
│   │   ├── auth/route.ts              # Login authentication
│   │   ├── chat/route.ts               # Chat proxy to backend
│   │   ├── conversation/clear/route.ts # Clear session
│   │   └── health/route.ts             # Health check
│   ├── (auth)/login/page.tsx           # Login page
│   ├── chat/
│   │   ├── page.tsx                   # Chat page shell
│   │   └── ChatApp.tsx                # Chat core UI
│   ├── components/
│   │   ├── ChatContainer.tsx           # Message list
│   │   ├── ChatInput.tsx              # Input box
│   │   ├── MessageBubble.tsx           # User/AI bubble
│   │   ├── ModelSelector.tsx           # Mode switcher
│   │   ├── ParticleBackground.tsx     # Animated particle bg
│   │   └── ThinkingBlock.tsx          # Reasoning display
│   ├── globals.css                     # Dark theme + glass vars
│   └── layout.tsx                      # Root layout
├── backend/
│   ├── main.py                         # FastAPI entry
│   ├── models/schemas.py               # Pydantic models
│   ├── services/
│   │   ├── deepseek_service.py         # DeepSeek API v3
│   │   └── openai_service.py          # Mock service (Phase 1)
│   ├── test_deepseek.py                # API test script
│   ├── DEEPSEEK_API_SPEC.md            # API spec doc
│   ├── .env                           # API Key (not tracked)
│   ├── .env.example                    # Template
│   └── requirements.txt
└── package.json
```

## Development Phases

| Phase | Content | Status |
|-------|---------|--------|
| Phase 1 | Project setup + Backend skeleton + Mock endpoints | Completed |
| Phase 2 | Frontend UI (login + chat + particle background) | Completed |
| Phase 3 | DeepSeek API integration (deepseek-chat) | Completed |
| Phase 4 | Dual-mode (chat/reasoner) + Thinking display + Error handling | Completed |

## Quick Start

```bash
# Frontend
npm install
npm run dev

# Backend (new terminal)
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --port 8000

# Open browser
open http://localhost:3000
# Login: admin / admin123
```

## Features

- **Login page** with glass-morphism dark UI
- **Chat mode** — fast responses via `deepseek-chat`
- **Reasoner mode** — shows thinking process via `deepseek-reasoner`
- **Real-time streaming** — SSE-powered progressive text rendering
- **Animated particle background** — sci-fi dark theme
- **Markdown rendering** — AI responses with code blocks support
- **Stop generation** — abort streaming mid-response
- **New conversation** — clears context
- **Mode switching** — prompts confirmation before clearing history

## Environment Variables

```env
# backend/.env (not committed to git)
DEEPSEEK_API_KEY=sk-your-valid-key-here
```
