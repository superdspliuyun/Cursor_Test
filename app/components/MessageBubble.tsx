"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import ThinkingBlock from "./ThinkingBlock";
import type { ChatMessage } from "../chat/ChatApp";

interface MessageBubbleProps {
  message: ChatMessage;
  showThinking: boolean;
  isStreaming?: boolean;
}

export default function MessageBubble({
  message,
  showThinking,
  isStreaming = false,
}: MessageBubbleProps) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[75%] rounded-2xl rounded-br-sm bg-gradient-to-br from-blue-600 to-violet-600 px-4 py-3 text-sm leading-relaxed text-white shadow-lg shadow-blue-500/20">
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
      </div>
    );
  }

  const thinkingStreaming = isStreaming && showThinking && !message.content;

  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] space-y-2">
        {showThinking && (message.thinking || thinkingStreaming) && (
          <ThinkingBlock
            content={message.thinking || ""}
            isStreaming={thinkingStreaming}
          />
        )}

        {message.content ? (
          <div className="rounded-2xl rounded-bl-sm border border-blue-500/10 bg-white/5 px-4 py-3 text-sm leading-relaxed text-blue-50 backdrop-blur-sm">
            <div className="prose prose-sm prose-invert max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content}
              </ReactMarkdown>
            </div>
          </div>
        ) : (
          isStreaming &&
          !showThinking && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-blue-500/10 bg-white/5 px-4 py-3 text-sm text-blue-300/60 backdrop-blur-sm">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-400 border-t-transparent" />
              生成中...
            </div>
          )
        )}
      </div>
    </div>
  );
}
