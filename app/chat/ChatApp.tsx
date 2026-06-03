"use client";

import { useState, useRef, useCallback } from "react";
import ChatContainer from "../components/ChatContainer";
import ChatInput from "../components/ChatInput";
import ModelSelector from "../components/ModelSelector";

export type ModelMode = "deepseek-chat" | "deepseek-reasoner";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  thinking?: string;
}

function mapApiError(message: string): string {
  if (message.includes("Authentication") || message.includes("API Key")) {
    return "API Key 无效，请检查 backend/.env 配置";
  }
  if (message.includes("RateLimit") || message.includes("429")) {
    return "请求过于频繁，请稍后再试";
  }
  if (message.includes("Connection") || message.includes("网络")) {
    return "网络连接失败，请确认后端已启动";
  }
  return message;
}

export default function ChatApp() {
  const [model, setModel] = useState<ModelMode>("deepseek-chat");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const clearConversation = useCallback(async () => {
    abortRef.current?.abort();
    setMessages([]);
    setError(null);
    setInput("");
    setIsLoading(false);
    try {
      await fetch("/api/conversation/clear", { method: "POST" });
    } catch {
      // 本地已清空即可
    }
  }, []);

  const handleModelChange = useCallback(
    (next: ModelMode) => {
      if (next === model) return;
      if (messages.length > 0) {
        const ok = window.confirm(
          "切换模式将开始新对话，当前聊天记录会被清空。是否继续？"
        );
        if (!ok) return;
      }
      void clearConversation();
      setModel(next);
    },
    [model, messages.length, clearConversation]
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = input.trim();
      if (!trimmed || isLoading) return;

      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: trimmed,
      };

      const historyForApi = [...messages, userMessage]
        .filter((m) => m.content)
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      const assistantId = `assistant-${Date.now()}`;
      const assistantMessage: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        thinking: model === "deepseek-reasoner" ? "" : undefined,
      };

      setMessages((prev) => [...prev, userMessage, assistantMessage]);
      setInput("");
      setIsLoading(true);
      setError(null);

      try {
        abortRef.current = new AbortController();
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: historyForApi,
            model,
          }),
          signal: abortRef.current.signal,
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(
            (errData as { error?: string }).error || "请求失败"
          );
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error("无法读取响应流");

        const decoder = new TextDecoder();
        let buffer = "";

        const updateAssistant = (
          updater: (msg: ChatMessage) => ChatMessage
        ) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? updater(m) : m))
          );
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const data = line.slice(6).trim();
            if (data === "[DONE]") continue;

            const parsed = JSON.parse(data) as {
              type?: string;
              content?: string;
            };

            if (parsed.type === "error" && parsed.content) {
              throw new Error(parsed.content);
            }

            if (parsed.type === "thinking" && parsed.content) {
              updateAssistant((m) => ({
                ...m,
                thinking: (m.thinking || "") + parsed.content,
              }));
            } else if (
              (parsed.type === "text" || !parsed.type) &&
              parsed.content
            ) {
              updateAssistant((m) => ({
                ...m,
                content: m.content + parsed.content,
              }));
            }
          }
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          const raw = (err as Error).message || "发生错误，请稍后重试";
          setError(mapApiError(raw));
          setMessages((prev) =>
            prev.filter(
              (m) =>
                m.id !== assistantId || Boolean(m.content || m.thinking)
            )
          );
        }
      } finally {
        setIsLoading(false);
        abortRef.current = null;
      }
    },
    [input, isLoading, model, messages]
  );

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
    setIsLoading(false);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-blue-500/10 bg-background/60 backdrop-blur-md px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 shadow-lg shadow-blue-500/20">
            <span className="text-sm font-bold text-white">LY</span>
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-wide text-white">LY Chat</h1>
            <p className="text-xs text-blue-200/40">DeepSeek · 智能对话</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void clearConversation()}
            disabled={isLoading}
            className="rounded-lg border px-3 py-1.5 text-sm hover:bg-secondary disabled:opacity-50"
          >
            新对话
          </button>
          {isLoading && (
            <button
              type="button"
              onClick={handleStop}
              className="rounded-lg bg-red-100 px-3 py-1.5 text-sm text-red-700 hover:bg-red-200"
            >
              停止
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              window.location.href = "/login";
            }}
            className="rounded-lg bg-secondary px-3 py-1.5 text-sm hover:bg-secondary/80"
          >
            退出
          </button>
        </div>
      </header>

      <ModelSelector
        value={model}
        onChange={handleModelChange}
        disabled={isLoading}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <ChatContainer messages={messages} isLoading={isLoading} model={model} />

        {error && (
          <div className="mx-4 mb-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <ChatInput
          input={input}
          onInputChange={setInput}
          onSubmit={handleSubmit}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
