"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type Stage = "idle" | "searching" | "generating" | "streaming";

const stageLabels: Record<Stage, string> = {
  idle: "",
  searching: "Searching cache\u2026",
  generating: "Generating prompt\u2026",
  streaming: "Streaming response\u2026",
};

type LoadingStageProps = {
  stage: Stage;
  className?: string;
};

export function LoadingStage({ stage, className }: LoadingStageProps) {
  if (stage === "idle") return null;

  return (
    <div
      className={cn(
        "flex items-center gap-2 text-xs text-slate-500",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="h-3.5 w-3.5 animate-spin" />
      <span>{stageLabels[stage]}</span>
    </div>
  );
}
