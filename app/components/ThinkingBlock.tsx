"use client";

import { useEffect, useState } from "react";

interface ThinkingBlockProps {
  content: string;
  isStreaming?: boolean;
}

export default function ThinkingBlock({
  content,
  isStreaming = false,
}: ThinkingBlockProps) {
  const [expanded, setExpanded] = useState(isStreaming);

  useEffect(() => {
    if (isStreaming) setExpanded(true);
  }, [isStreaming]);

  if (!content && !isStreaming) return null;

  const preview =
    content.length > 100 ? `${content.slice(0, 100)}...` : content;

  return (
    <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3 text-xs text-blue-200/90 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium text-blue-300">
          <span>🧠</span>
          <span>思考过程</span>
          {isStreaming && (
            <span className="inline-flex items-center gap-1 text-blue-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-400" />
              推理中
            </span>
          )}
        </div>
        {content && (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="shrink-0 rounded px-2 py-0.5 text-xs text-blue-400 hover:bg-blue-500/10 hover:text-blue-300 transition-all"
          >
            {expanded ? "收起" : "展开"}
          </button>
        )}
      </div>

      {isStreaming && !content && (
        <p className="mt-2 text-blue-300/60 animate-pulse">
          正在分析问题，请稍候...
        </p>
      )}

      {content && expanded && (
        <pre className="mt-2 max-h-48 overflow-y-auto whitespace-pre-wrap break-words font-mono leading-relaxed text-blue-200/80">
          {content}
        </pre>
      )}

      {content && !expanded && (
        <p className="mt-2 font-mono text-blue-300/60">{preview}</p>
      )}
    </div>
  );
}
