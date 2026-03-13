"use client";

import { useState, useCallback } from "react";
import { Menu, X, Zap } from "lucide-react";
import { ChatContainer } from "./ChatContainer";
import { SidebarHistory, type HistoryEntry } from "./SidebarHistory";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function ChatShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const handleHistoryUpdate = useCallback((entries: HistoryEntry[]) => {
    setHistory(entries);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-slate-50 transition-transform duration-200 md:static md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Sidebar header */}
        <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-slate-700" />
            <span className="text-sm font-semibold text-slate-800">
              PromptCache
            </span>
          </div>
          <Button
            variant="icon"
            onClick={() => setSidebarOpen(false)}
            className="md:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Sidebar content */}
        <div className="flex-1 overflow-y-auto">
          <SidebarHistory entries={history} />
        </div>
      </aside>

      {/* Main area */}
      <div className="flex flex-1 flex-col">
        {/* Top bar (mobile) */}
        <header className="flex h-14 items-center border-b border-slate-200 px-4 md:hidden">
          <Button
            variant="icon"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="ml-3 flex items-center gap-2">
            <Zap className="h-4 w-4 text-slate-700" />
            <span className="text-sm font-semibold text-slate-800">
              PromptCache
            </span>
          </div>
        </header>

        {/* Chat area */}
        <main className="flex-1 overflow-hidden">
          <ChatContainer onHistoryUpdate={handleHistoryUpdate} />
        </main>
      </div>
    </div>
  );
}
