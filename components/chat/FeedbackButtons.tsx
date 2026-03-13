"use client";

import { useState } from "react";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type FeedbackButtonsProps = {
  promptId: string | null;
  className?: string;
};

export function FeedbackButtons({ promptId, className }: FeedbackButtonsProps) {
  const [submitted, setSubmitted] = useState<"up" | "down" | null>(null);
  const [loading, setLoading] = useState(false);

  if (!promptId) return null;

  async function handleRate(rating: "up" | "down") {
    if (submitted || loading) return;
    setLoading(true);
    try {
      await fetch("/api/rate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ promptId, rating }),
      });
      setSubmitted(rating);
    } catch {
      // silently fail for MVP
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Button
        variant="icon"
        onClick={() => handleRate("up")}
        disabled={submitted !== null || loading}
        aria-label="Thumbs up"
        className={cn(
          "h-7 w-7",
          submitted === "up" && "text-emerald-600 bg-emerald-50"
        )}
      >
        <ThumbsUp className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant="icon"
        onClick={() => handleRate("down")}
        disabled={submitted !== null || loading}
        aria-label="Thumbs down"
        className={cn(
          "h-7 w-7",
          submitted === "down" && "text-red-500 bg-red-50"
        )}
      >
        <ThumbsDown className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
