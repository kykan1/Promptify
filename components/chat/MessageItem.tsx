"use client";

import type { Message } from "ai";
import { cn } from "@/lib/utils";
import { ResponseMeta } from "./ResponseMeta";
import { User, Bot } from "lucide-react";

type MessageMeta = {
  cached: boolean | null;
  domain: string | null;
  promptId: string | null;
};

type MessageItemProps = {
  message: Message;
  meta?: MessageMeta;
  isStreaming?: boolean;
};

export function MessageItem({ message, meta, isStreaming }: MessageItemProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex w-full gap-3",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      {!isUser && (
        <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100">
          <Bot className="h-4 w-4 text-slate-600" />
        </div>
      )}

      <div
        className={cn(
          "max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isUser
            ? "bg-slate-900 text-white"
            : "bg-slate-50 border border-slate-200 text-slate-800"
        )}
      >
        <div
          className={cn("whitespace-pre-wrap break-words", isStreaming && "animate-pulse-subtle")}
          aria-live={!isUser ? "polite" : undefined}
        >
          {message.content}
          {isStreaming && (
            <span className="ml-0.5 inline-block h-4 w-1 animate-blink bg-slate-400 align-middle" />
          )}
        </div>

        {!isUser && !isStreaming && message.content && meta && (
          <ResponseMeta
            cached={meta.cached}
            domain={meta.domain}
            promptId={meta.promptId}
            content={message.content}
          />
        )}
      </div>

      {isUser && (
        <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900">
          <User className="h-4 w-4 text-white" />
        </div>
      )}
    </div>
  );
}
