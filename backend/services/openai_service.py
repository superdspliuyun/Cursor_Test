import os
import json
import asyncio
from dotenv import load_dotenv

load_dotenv()

DEEPSEEK_API_KEY = os.getenv("DEEPSEEK_API_KEY", "")
DEEPSEEK_BASE_URL = "https://api.deepseek.com"


def get_mock_streaming_response(user_message: str) -> list[dict]:
    """返回 mock 流式响应，模拟打字效果"""
    responses = {
        "你好": "你好！有什么我可以帮助你的吗？",
        "hello": "Hello! How can I assist you today?",
        "hi": "Hi there! What would you like to know?",
    }

    default_response = (
        "这是一条来自 Mock 模式的回复。\n\n"
        "在 Phase 1 阶段，后端尚未接入真实的 DeepSeek API，"
        "当前所有回复均为预设的模拟数据。\n\n"
        "你的消息是："
    )

    key = user_message.strip().lower()
    reply = responses.get(key, default_response + f"\n\n「{user_message}」")

    chunks = []
    for i, char in enumerate(reply):
        chunks.append({"content": char, "type": "text"})
        if i % 5 == 4:
            chunks.append({"content": "", "type": "text"})

    chunks.append({"content": "", "type": "done"})
    return chunks


def format_sse(data: dict) -> str:
    """将数据格式化为 SSE 事件"""
    return f"data: {json.dumps(data, ensure_ascii=False)}\n\n"


async def mock_chat_stream(messages: list[dict]):
    """Mock 流式聊天（不调用真实 API）"""
    user_message = messages[-1].get("content", "") if messages else ""

    chunks = get_mock_streaming_response(user_message)
    for chunk in chunks:
        if chunk["type"] == "done":
            yield "data: [DONE]\n\n"
        else:
            yield format_sse(chunk)
        await asyncio.sleep(0.02)