from pydantic import BaseModel, Field
from typing import Literal, Optional


class Message(BaseModel):
    role: Literal["user", "assistant", "system"]
    content: str


class ChatRequest(BaseModel):
    messages: list[Message]
    model: Literal["deepseek-chat", "deepseek-reasoner"] = "deepseek-chat"
    temperature: float = Field(default=1.0, ge=0.0, le=2.0)
    max_tokens: int = Field(default=2048, ge=1)


class ChatResponse(BaseModel):
    content: str
    model: str
    finish_reason: Optional[str] = None