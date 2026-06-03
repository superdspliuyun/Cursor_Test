"use client";

import { useRef, useEffect } from "react";
import MessageBubble from "./MessageBubble";
import type { ChatMessage, ModelMode } from "../chat/ChatApp";

interface ChatContainerProps {
  messages: ChatMessage[];
  isLoading: boolean;
  model: ModelMode;
}

export default function ChatContainer({
  messages,
  isLoading,
  model,
}: ChatContainerProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <div className="text-6xl">🤖</div>
        <p className="text-lg font-medium text-blue-200/80">开始对话吧</p>
        <p className="text-sm text-blue-200/40">
          {model === "deepseek-reasoner"
            ? "推理模式：先展示思考过程，再给出答案"
            : "对话模式：直接返回回答"}
        </p>
      </div>
    );
  }

  const lastMsg = messages[messages.length - 1];
  const showGlobalLoading =
    isLoading &&
    lastMsg?.role === "assistant" &&
    !lastMsg.content &&
    !lastMsg.thinking;

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
      {messages.map((message, index) => (
        <MessageBubble
          key={message.id}
          message={message}
          showThinking={model === "deepseek-reasoner"}
          isStreaming={
            isLoading &&
            index === messages.length - 1 &&
            message.role === "assistant"
          }
        />
      ))}
      {showGlobalLoading && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span>连接中...</span>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
