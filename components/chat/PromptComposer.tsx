"use client";

import { useRef, type KeyboardEvent, type FormEvent } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DomainSelector } from "./DomainSelector";
import { LoadingStage, type Stage } from "./LoadingStage";
import type { Domain } from "@/types";
import { cn } from "@/lib/utils";

type PromptComposerProps = {
  input: string;
  onInputChange: (value: string) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  domain: Domain;
  onDomainChange: (domain: Domain) => void;
  isLoading: boolean;
  stage: Stage;
  className?: string;
};

export function PromptComposer({
  input,
  onInputChange,
  onSubmit,
  domain,
  onDomainChange,
  isLoading,
  stage,
  className,
}: PromptComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !isLoading) {
        const form = textareaRef.current?.closest("form");
        if (form) {
          form.requestSubmit();
        }
      }
    }
  }

  function handleInput() {
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = Math.min(el.scrollHeight, 160) + "px";
    }
  }

  return (
    <div
      className={cn(
        "border-t border-slate-200 bg-white px-4 pb-4 pt-3",
        className
      )}
    >
      <div className="mx-auto max-w-3xl">
        <LoadingStage stage={stage} className="mb-2" />

        <form onSubmit={onSubmit} className="flex items-end gap-2">
          <DomainSelector
            value={domain}
            onChange={onDomainChange}
            className="shrink-0"
          />

          <div className="relative flex-1">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onInput={handleInput}
              placeholder="Describe what you need\u2026"
              rows={1}
              disabled={isLoading}
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-12 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:opacity-50"
              aria-label="Prompt input"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            disabled={!input.trim() || isLoading}
            aria-label="Send message"
            className="h-[46px] w-[46px] shrink-0 rounded-xl p-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
