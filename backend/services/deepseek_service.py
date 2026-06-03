import json
import os
from pathlib import Path
from typing import AsyncIterator, Optional

from dotenv import load_dotenv
from openai import AsyncOpenAI, APIConnectionError, APIStatusError, AuthenticationError, RateLimitError

_BACKEND_DIR = Path(__file__).resolve().parent.parent
load_dotenv(_BACKEND_DIR / ".env", override=True)

DEEPSEEK_API_KEY = os.getenv("DEEPSEEK_API_KEY", "").strip()
DEEPSEEK_BASE_URL = "https://api.deepseek.com"
DEFAULT_MODEL = "deepseek-chat"

MODE_CHAT = "deepseek-chat"
MODE_REASONER = "deepseek-reasoner"


def format_sse(data: dict) -> str:
    return f"data: {json.dumps(data, ensure_ascii=False)}\n\n"


def friendly_error_message(exc: Exception) -> str:
    if isinstance(exc, AuthenticationError):
        return "API Key 无效或已过期，请检查 backend/.env 中的 DEEPSEEK_API_KEY"
    if isinstance(exc, RateLimitError):
        return "请求过于频繁或余额不足，请稍后再试"
    if isinstance(exc, APIConnectionError):
        return "无法连接 DeepSeek 服务，请检查网络"
    if isinstance(exc, APIStatusError):
        if exc.status_code == 401:
            return "API Key 认证失败，请检查配置"
        if exc.status_code == 429:
            return "请求频率超限，请稍后再试"
        if exc.status_code >= 500:
            return "DeepSeek 服务暂时不可用，请稍后重试"
        return f"DeepSeek 返回错误 ({exc.status_code})"
    return f"请求失败: {type(exc).__name__}: {str(exc)}"


def _build_client() -> AsyncOpenAI:
    return AsyncOpenAI(api_key=DEEPSEEK_API_KEY, base_url=DEEPSEEK_BASE_URL)


async def _stream_completion(
    messages: list[dict],
    thinking_enabled: bool,
) -> AsyncIterator[str]:
    """底层流式调用，thinking_enabled 控制是否开启思考模式"""
    client = _build_client()
    kwargs: dict = {
        "model": DEFAULT_MODEL,
        "messages": messages,
        "stream": True,
    }
    if thinking_enabled:
        kwargs["extra_body"] = {"thinking": {"type": "enabled"}}

    stream = await client.chat.completions.create(**kwargs)
    async for chunk in stream:
        if not chunk.choices:
            continue
        delta = chunk.choices[0].delta
        if delta is None:
            continue

        rc = getattr(delta, "reasoning_content", None)
        if rc:
            yield format_sse({"type": "thinking", "content": rc})
            continue

        text = getattr(delta, "content", None)
        if text:
            yield format_sse({"type": "text", "content": text})


async def chat_with_model(messages: list[dict]) -> AsyncIterator[str]:
    """对话模式：仅返回最终答案（type: text）"""
    async for event in _stream_completion(messages, thinking_enabled=False):
        yield event
    yield "data: [DONE]\n\n"


async def chat_with_reasoner(messages: list[dict]) -> AsyncIterator[str]:
    """推理模式：先 thinking 后 text"""
    async for event in _stream_completion(messages, thinking_enabled=True):
        yield event
    yield "data: [DONE]\n\n"


async def deepseek_chat_stream(
    messages: list[dict],
    mode: str = MODE_CHAT,
) -> AsyncIterator[str]:
    """根据 mode 分发到对应对话/推理服务"""
    if not DEEPSEEK_API_KEY:
        yield format_sse({
            "type": "error",
            "content": "未配置 DEEPSEEK_API_KEY，请在 backend/.env 中设置",
        })
        yield "data: [DONE]\n\n"
        return

    try:
        if mode == MODE_REASONER:
            async for event in chat_with_reasoner(messages):
                yield event
        else:
            async for event in chat_with_model(messages):
                yield event
    except Exception as e:
        yield format_sse({"type": "error", "content": friendly_error_message(e)})
        yield "data: [DONE]\n\n"
