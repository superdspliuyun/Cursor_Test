# DeepSeek API 对接规范（测试记录）

> 基于 `test_deepseek.py` 实测与官方文档整理，供 Phase 3/4 前后端对接使用。

## 基础配置

| 项 | 值 |
|---|---|
| Base URL | `https://api.deepseek.com` |
| SDK | `openai` Python SDK（兼容 OpenAI API） |
| 统一对话模型 | `deepseek-chat`（v3.2 混合推理，推荐） |
| 专用推理模型 | `deepseek-reasoner`（等价于开启思考） |

## 开启思考模式（二选一）

1. **模型名**：`model: "deepseek-reasoner"`
2. **参数**（推荐与 `deepseek-chat` 配合）：

```python
extra_body={"thinking": {"type": "enabled"}}
```

## 请求体

```json
{
  "model": "deepseek-chat",
  "messages": [
    {"role": "user", "content": "..."}
  ],
  "stream": true
}
```

多轮对话时，assistant 消息只带 `content`（最终答案），**不要**把 `reasoning_content` 写回历史（官方示例）。

## 非流式响应字段（`stream=false`）

顶层：

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | string | 请求 ID |
| `model` | string | 实际模型（实测可能为 `deepseek-v4-flash` 等别名） |
| `created` | int | 时间戳 |
| `usage` | object | token 统计，含嵌套 `completion_tokens_details` 等 |
| `choices` | array | 通常 1 条 |

`choices[0]`：

| 字段 | 说明 |
|------|------|
| `index` | 0 |
| `finish_reason` | 如 `stop` |
| `message.role` | `assistant` |
| `message.content` | **最终回答正文** |
| `message.reasoning_content` | **思考链全文**（思考模式才有） |

## 流式响应字段（`stream=true`）

每个 **chunk** 结构：

| 字段 | 说明 |
|------|------|
| `id` | 与请求关联 |
| `model` | 模型名 |
| `created` | 时间戳 |
| `choices[0].index` | 0 |
| `choices[0].finish_reason` | 末 chunk 可能为 `stop`，中间多为 `null` |
| `choices[0].delta` | 增量内容 |

`delta` 关键字段（与官方示例一致）：

| 字段 | 说明 | 前端 SSE type |
|------|------|----------------|
| `delta.reasoning_content` | 思考过程片段（先输出） | `thinking` |
| `delta.content` | 最终答案片段（后输出） | `text` |
| `delta.role` | 首包可能出现 `assistant` | 可忽略 |

**拼接逻辑**（官方）：

```python
for chunk in response:
    if chunk.choices[0].delta.reasoning_content:
        reasoning_content += chunk.choices[0].delta.reasoning_content
    else:
        content += chunk.choices[0].delta.content or ""
```

注意：`reasoning_content` 与 `content` **分阶段** 到达，不要混在同一字段。

## 建议的前端 SSE 协议（本项目）

后端转发给 Next.js 时统一为：

```
data: {"type":"thinking","content":"..."}
data: {"type":"text","content":"..."}
data: [DONE]
```

| type | 来源 |
|------|------|
| `thinking` | `delta.reasoning_content` |
| `text` | `delta.content` |

## 测试用例对照

| 测试 | model | thinking | stream | 预期 |
|------|-------|----------|--------|------|
| 1 | deepseek-reasoner | - | true | 有 reasoning_content + content |
| 2 | deepseek-chat | enabled | true | 同测试 1 |
| 3 | deepseek-chat | enabled | false | message 含 reasoning_content + content |
| 4 | deepseek-chat | - | false | 仅 content |
| 5/6 | 多轮 | - | true | 同上，需完整 messages |

## 实测片段（测试 1 流式汇总示例）

- 总 chunk 数：约 119
- `reasoning_content` 先输出（英文思维链）
- `content` 后输出最终答案

## 安全提醒

- API Key 仅用于本地测试；Phase 3 起应写入 `backend/.env`，勿提交 Git。
