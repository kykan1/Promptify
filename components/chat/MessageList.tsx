"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import type { Message } from "ai";
import { MessageItem } from "./MessageItem";
import { cn } from "@/lib/utils";

type MessageMeta = {
  cached: boolean | null;
  domain: string | null;
  promptId: string | null;
};

type MessageListProps = {
  messages: Message[];
  metaMap: Map<string, MessageMeta>;
  isLoading: boolean;
  className?: string;
};

export function MessageList({
  messages,
  metaMap,
  isLoading,
  className,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [userScrolled, setUserScrolled] = useState(false);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (!userScrolled) {
      scrollToBottom();
    }
  }, [messages, scrollToBottom, userScrolled]);

  function handleScroll() {
    const el = containerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setUserScrolled(distanceFromBottom > 100);
  }

  const lastMessage = messages[messages.length - 1];
  const isStreamingLast =
    isLoading && lastMessage?.role === "assistant";

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className={cn(
        "flex-1 overflow-y-auto px-4 py-6",
        className
      )}
    >
      {messages.length === 0 && (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <div className="rounded-2xl bg-slate-50 p-8">
            <h2 className="text-lg font-semibold text-slate-800">
              PromptCache
            </h2>
            <p className="mt-2 max-w-sm text-sm text-slate-500">
              Describe what you need and select a domain. We&apos;ll find a cached expert prompt or generate one for you.
            </p>
          </div>
        </div>
      )}

      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        {messages.map((msg) => (
          <MessageItem
            key={msg.id}
            message={msg}
            meta={metaMap.get(msg.id)}
            isStreaming={isStreamingLast && msg.id === lastMessage.id}
          />
        ))}
      </div>

      <div ref={bottomRef} />
    </div>
  );
}
