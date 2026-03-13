"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FeedbackButtons } from "./FeedbackButtons";
import { cn } from "@/lib/utils";

type ResponseMetaProps = {
  cached: boolean | null;
  domain: string | null;
  promptId: string | null;
  content: string;
  className?: string;
};

export function ResponseMeta({
  cached,
  domain,
  promptId,
  content,
  className,
}: ResponseMetaProps) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div
      className={cn(
        "mt-2 flex flex-wrap items-center gap-2 text-xs",
        className
      )}
    >
      {cached !== null && (
        <Badge variant={cached ? "cached" : "live"}>
          {cached ? "Cached" : "Live"}
        </Badge>
      )}
      {domain && <Badge variant="neutral">{domain}</Badge>}
      <Button
        variant="icon"
        onClick={handleCopy}
        aria-label="Copy response"
        className="h-6 w-6"
      >
        {copied ? (
          <Check className="h-3 w-3 text-emerald-600" />
        ) : (
          <Copy className="h-3 w-3" />
        )}
      </Button>
      <FeedbackButtons promptId={promptId} />
    </div>
  );
}
