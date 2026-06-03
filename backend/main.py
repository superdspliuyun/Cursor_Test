from collections import defaultdict
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException

load_dotenv(Path(__file__).resolve().parent / ".env", override=True)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from models.schemas import ChatRequest
from services.deepseek_service import (
    DEEPSEEK_API_KEY,
    DEFAULT_MODEL,
    deepseek_chat_stream,
)

sessions: dict[str, list[dict]] = defaultdict(list)


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("LY Chat Backend starting...")
    if not DEEPSEEK_API_KEY:
        print("WARNING: DEEPSEEK_API_KEY not set in .env")
    yield
    print("LY Chat Backend shutting down...")


app = FastAPI(
    title="LY Chat API",
    version="0.3.0",
    description="类 ChatGPT 对话系统后端（Phase 4 - 双模式集成）",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check():
    return {
        "status": "ok",
        "timestamp": __import__("datetime").datetime.now().isoformat(),
        "version": "0.3.0",
        "mode": "deepseek",
        "modes": ["deepseek-chat", "deepseek-reasoner"],
        "model": DEFAULT_MODEL,
        "api_key_configured": bool(DEEPSEEK_API_KEY),
        "api_key_suffix": DEEPSEEK_API_KEY[-4:] if len(DEEPSEEK_API_KEY) >= 4 else None,
    }


@app.post("/chat")
async def chat(request: ChatRequest):
    """流式聊天：deepseek-chat 对话模式 / deepseek-reasoner 推理模式（均用 deepseek-chat + thinking）"""
    if not request.messages:
        raise HTTPException(status_code=400, detail="messages 不能为空")

    api_messages = [
        {"role": m.role, "content": m.content}
        for m in request.messages
        if m.content
    ]

    return StreamingResponse(
        deepseek_chat_stream(api_messages, mode=request.model),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@app.post("/conversation/clear")
async def clear_conversation():
    sessions["default"].clear()
    return {"status": "ok", "message": "会话已清空"}
