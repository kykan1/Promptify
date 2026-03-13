"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useChat } from "ai/react";
import type { Domain } from "@/types";
import type { Stage } from "./LoadingStage";
import type { HistoryEntry } from "./SidebarHistory";
import { MessageList } from "./MessageList";
import { PromptComposer } from "./PromptComposer";

type MessageMeta = {
  cached: boolean | null;
  domain: string | null;
  promptId: string | null;
};

type ChatContainerProps = {
  onHistoryUpdate?: (entries: HistoryEntry[]) => void;
};

export function ChatContainer({ onHistoryUpdate }: ChatContainerProps) {
  const [domain, setDomain] = useState<Domain>("coding");
  const [stage, setStage] = useState<Stage>("idle");
  const [metaMap, setMetaMap] = useState<Map<string, MessageMeta>>(new Map());
  const historyRef = useRef<HistoryEntry[]>([]);

  const {
    messages,
    input,
    setInput,
    handleSubmit,
    isLoading,
    data,
  } = useChat({
    api: "/api/chat",
    body: { domain },
    onResponse() {
      setStage("streaming");
    },
    onFinish() {
      setStage("idle");
    },
    onError() {
      setStage("idle");
    },
  });

  // Parse streaming metadata from the data channel
  useEffect(() => {
    if (!data || data.length === 0) return;

    const latest = data[data.length - 1] as Record<string, unknown> | undefined;
    if (!latest || typeof latest !== "object") return;

    const promptId = (latest.promptId as string) ?? null;
    const cached = typeof latest.cached === "boolean" ? latest.cached : null;
    const metaDomain = (latest.domain as string) ?? null;

    // Find the latest assistant message to attach meta
    const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
    if (lastAssistant) {
      setMetaMap((prev) => {
        const next = new Map(prev);
        next.set(lastAssistant.id, { cached, domain: metaDomain, promptId });
        return next;
      });
    }
  }, [data, messages]);

  // Track history entries from user messages
  useEffect(() => {
    const userMessages = messages.filter((m) => m.role === "user");
    const entries: HistoryEntry[] = userMessages.map((m) => ({
      id: m.id,
      preview: m.content.length > 60 ? m.content.slice(0, 60) + "\u2026" : m.content,
      domain,
    }));

    if (entries.length !== historyRef.current.length) {
      historyRef.current = entries;
      onHistoryUpdate?.(entries);
    }
  }, [messages, domain]);

  const handleFormSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!input.trim() || isLoading) return;
      setStage("searching");
      handleSubmit(e);
    },
    [input, isLoading, handleSubmit]
  );

  return (
    <div className="flex h-full flex-col">
      <MessageList
        messages={messages}
        metaMap={metaMap}
        isLoading={isLoading}
        className="flex-1"
      />

      <PromptComposer
        input={input}
        onInputChange={setInput}
        onSubmit={handleFormSubmit}
        domain={domain}
        onDomainChange={setDomain}
        isLoading={isLoading}
        stage={stage}
      />
    </div>
  );
}
