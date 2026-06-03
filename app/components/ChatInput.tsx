"use client";

import { useRef } from "react";
import { clsx } from "clsx";

interface ChatInputProps {
  input: string;
  onInputChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
}

export default function ChatInput({
  input,
  onInputChange,
  onSubmit,
  isLoading,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && (input || "").trim()) {
        textareaRef.current?.form?.requestSubmit();
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onInputChange(e.target.value);
    const ta = e.target;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`;
  };

  return (
    <div className="border-t border-blue-500/10 bg-background/60 backdrop-blur-md px-4 py-3">
      <form onSubmit={onSubmit} className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={
            isLoading ? "等待回复..." : "输入消息，Enter 发送，Shift+Enter 换行"
          }
          disabled={isLoading}
          rows={1}
          className={clsx(
            "flex-1 resize-none rounded-xl border border-blue-500/20 bg-white/5 px-4 py-3 text-sm text-white shadow-inner placeholder-blue-200/30",
            "focus:border-blue-400/60 focus:outline-none focus:ring-2 focus:ring-blue-500/20",
            "disabled:opacity-40 disabled:cursor-not-allowed",
            "max-h-40 overflow-y-auto transition-all"
          )}
          style={{ minHeight: "48px" }}
        />
        <button
          type="submit"
          disabled={isLoading || !(input || "").trim()}
          className={clsx(
            "flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold shadow-lg transition-all",
            "disabled:opacity-40 disabled:cursor-not-allowed",
            "bg-gradient-to-r from-blue-600 to-violet-600 text-white",
            "hover:from-blue-500 hover:to-violet-500",
            "active:scale-95"
          )}
        >
          {isLoading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            "发送"
          )}
        </button>
      </form>
    </div>
  );
}
