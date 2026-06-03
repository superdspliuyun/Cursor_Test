"""
DeepSeek API 测试脚本
用于测试 deepseek-chat / deepseek-reasoner 模型的流式与非流式响应
测试思考模式、reasoning_content 字段等

运行方式：
    cd D:\cusor-usr\ly-test-1\backend
    python test_deepseek.py
"""

import os
from openai import OpenAI
import json
from typing import Any, Optional
from dotenv import load_dotenv

# ============================================================
# 配置
# ============================================================
load_dotenv()
API_KEY = os.getenv("DEEPSEEK_API_KEY", "")
BASE_URL = "https://api.deepseek.com"

if not API_KEY:
    raise SystemExit("请在 backend/.env 中设置 DEEPSEEK_API_KEY")
# 流式时仅详细打印前 N 个 chunk（避免刷屏），汇总仍会统计全部
MAX_CHUNK_DETAIL = 5

client = OpenAI(api_key=API_KEY, base_url=BASE_URL)


def to_serializable(obj: Any) -> Any:
    """将 OpenAI/Pydantic 对象转为可 JSON 序列化的结构"""
    if obj is None:
        return None
    if isinstance(obj, (str, int, float, bool)):
        return obj
    if isinstance(obj, dict):
        return {k: to_serializable(v) for k, v in obj.items()}
    if isinstance(obj, (list, tuple)):
        return [to_serializable(v) for v in obj]
    if hasattr(obj, "model_dump"):
        return to_serializable(obj.model_dump())
    if hasattr(obj, "dict"):
        return to_serializable(obj.dict())
    return str(obj)


def print_json(label: str, obj: Any) -> None:
    print(f"{label}: {json.dumps(to_serializable(obj), ensure_ascii=False, indent=2)}")


def test_model(model: str, messages: list, thinking: Optional[dict] = None,
               stream: bool = False, label: str = ""):
    """通用测试函数，统一打印 chunk 全部字段"""
    print(f"\n{'='*60}")
    print(f"[{label}] model={model} | stream={stream} | thinking={thinking}")
    print(f"请求消息: {json.dumps(messages, ensure_ascii=False, indent=2)}")
    print(f"{'='*60}")

    kwargs = {
        "model": model,
        "messages": messages,
        "stream": stream,
    }
    if thinking:
        kwargs["extra_body"] = {"thinking": thinking}

    try:
        response = client.chat.completions.create(**kwargs)
    except Exception as e:
        print(f"请求异常: {type(e).__name__}: {e}")
        return

    if not stream:
        # 非流式：打印完整响应所有字段
        print("\n[完整响应对象]")
        print(f"类型: {type(response)}")
        print(f"id: {response.id}")
        print(f"model: {response.model}")
        print(f"created: {response.created}")
        print_json("usage", response.usage)
        print(f"choices count: {len(response.choices)}")
        for i, choice in enumerate(response.choices):
            print(f"\n  choice[{i}]:")
            print(f"    index: {choice.index}")
            print(f"    finish_reason: {choice.finish_reason}")
            msg = choice.message
            print(f"    message.role: {msg.role}")
            print(f"    message.content: {msg.content}")
            rc = getattr(msg, "reasoning_content", None)
            if rc is not None:
                print(f"    message.reasoning_content 长度: {len(rc)}")
                print(f"    message.reasoning_content 前200字: {repr(rc[:200])}")
            print_json("    message (完整)", msg)
        return response
    else:
        # 流式：逐 chunk 打印 delta 全部字段
        reasoning_content = ""
        content = ""
        chunk_count = 0

        print("\n[流式 Chunk 列表]")
        last_chunk = None
        for chunk in response:
            chunk_count += 1
            last_chunk = chunk
            delta = chunk.choices[0].delta if chunk.choices else None
            if delta:
                if getattr(delta, "content", None):
                    content += delta.content
                rc = getattr(delta, "reasoning_content", None)
                if rc:
                    reasoning_content += rc

            if chunk_count <= MAX_CHUNK_DETAIL:
                print(f"\n--- chunk #{chunk_count} (详细) ---")
                print(f"  chunk.id: {chunk.id}")
                print(f"  chunk.model: {chunk.model}")
                print_json("  chunk (完整)", chunk)

        if chunk_count > MAX_CHUNK_DETAIL and last_chunk:
            print(f"\n... 省略中间 {chunk_count - MAX_CHUNK_DETAIL - 1} 个 chunk ...")
            print(f"\n--- chunk #{chunk_count} (最后一个，详细) ---")
            print_json("  chunk (完整)", last_chunk)

        print(f"\n[汇总]")
        print(f"总 chunk 数: {chunk_count}")
        print(f"reasoning_content 累计长度: {len(reasoning_content)}")
        print(f"reasoning_content 前100字符: {repr(reasoning_content[:100])}")
        print(f"content 累计: {repr(content[:200])}")
        return content, reasoning_content


# ============================================================
# 测试用例
# ============================================================
TEST_MESSAGE = "9.11 and 9.8, which is greater?"
TEST_MESSAGES = [{"role": "user", "content": TEST_MESSAGE}]
TEST_MESSAGES_2 = [
    {"role": "user", "content": "9.11 and 9.8, which is greater?"},
    {"role": "assistant", "content": ""},
    {"role": "user", "content": "How many Rs are there in the word 'strawberry'?"},
]

if __name__ == "__main__":
    print("DeepSeek API 全面测试开始...\n")

    # ============================================================
    # 测试 1：deepseek-reasoner + 流式（标准推理模式）
    # ============================================================
    test_model(
        model="deepseek-reasoner",
        messages=TEST_MESSAGES,
        stream=True,
        label="测试1 - deepseek-reasoner 流式（标准推理）"
    )

    # ============================================================
    # 测试 2：deepseek-chat + extra_body thinking enabled + 流式
    # ============================================================
    test_model(
        model="deepseek-chat",
        messages=TEST_MESSAGES,
        thinking={"type": "enabled"},
        stream=True,
        label="测试2 - deepseek-chat + thinking enabled 流式"
    )

    # ============================================================
    # 测试 3：deepseek-chat + extra_body thinking enabled + 非流式
    # ============================================================
    test_model(
        model="deepseek-chat",
        messages=TEST_MESSAGES,
        thinking={"type": "enabled"},
        stream=False,
        label="测试3 - deepseek-chat + thinking enabled 非流式"
    )

    # ============================================================
    # 测试 4：deepseek-chat 非流式（无思考模式）
    # ============================================================
    test_model(
        model="deepseek-chat",
        messages=TEST_MESSAGES,
        stream=False,
        label="测试4 - deepseek-chat 非流式（无思考）"
    )

    # ============================================================
    # 测试 5：deepseek-reasoner + 多轮对话
    # ============================================================
    test_model(
        model="deepseek-reasoner",
        messages=TEST_MESSAGES_2,
        stream=True,
        label="测试5 - deepseek-reasoner 多轮流式"
    )

    # ============================================================
    # 测试 6：deepseek-chat + thinking enabled + 多轮流式
    # ============================================================
    test_model(
        model="deepseek-chat",
        messages=TEST_MESSAGES_2,
        thinking={"type": "enabled"},
        stream=True,
        label="测试6 - deepseek-chat 多轮流式 + thinking"
    )

    print("\n\n全部测试完成！")