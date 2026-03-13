"use client";

import { MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

type HistoryEntry = {
  id: string;
  preview: string;
  domain: string;
};

type SidebarHistoryProps = {
  entries: HistoryEntry[];
  className?: string;
};

export function SidebarHistory({ entries, className }: SidebarHistoryProps) {
  return (
    <div className={cn("flex flex-col gap-1 px-2 py-3", className)}>
      <h3 className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Recent Prompts
      </h3>

      {entries.length === 0 && (
        <p className="px-2 text-xs text-slate-400">No history yet</p>
      )}

      {entries.map((entry) => (
        <button
          key={entry.id}
          className="flex items-start gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
        >
          <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <span className="line-clamp-2">{entry.preview}</span>
        </button>
      ))}
    </div>
  );
}

export type { HistoryEntry };
