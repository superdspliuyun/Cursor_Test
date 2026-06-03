"use client";

import { clsx } from "clsx";
import type { ModelMode } from "../chat/ChatApp";

interface ModelSelectorProps {
  value: ModelMode;
  onChange: (model: ModelMode) => void;
  disabled?: boolean;
}

const models: { id: ModelMode; label: string; icon: string }[] = [
  { id: "deepseek-chat", label: "对话", icon: "💬" },
  { id: "deepseek-reasoner", label: "推理", icon: "🧠" },
];

export default function ModelSelector({
  value,
  onChange,
  disabled,
}: ModelSelectorProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-blue-500/10 bg-background/40 px-4 py-2 backdrop-blur-sm">
      <span className="text-xs font-medium text-blue-200/60">模式</span>
      <div className="flex gap-1">
        {models.map((m) => (
          <button
            key={m.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(m.id)}
            className={clsx(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all",
              value === m.id
                ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg shadow-blue-500/20"
                : "bg-white/5 text-blue-200/70 hover:bg-white/10 hover:text-white",
              disabled && "opacity-40 cursor-not-allowed"
            )}
          >
            <span>{m.icon}</span>
            <span>{m.label}</span>
          </button>
        ))}
      </div>
      <span className="ml-auto text-xs text-blue-200/40">
        deepseek-chat
      </span>
    </div>
  );
}
