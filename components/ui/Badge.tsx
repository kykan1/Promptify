"use client";

import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "cached" | "live" | "neutral";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
};

const variantStyles: Record<BadgeVariant, string> = {
  cached:
    "bg-emerald-50 text-emerald-700 border-emerald-200",
  live:
    "bg-blue-50 text-blue-700 border-blue-200",
  neutral:
    "bg-slate-50 text-slate-600 border-slate-200",
};

function Badge({ className, variant = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        variantStyles[variant],
        className
      )}
      {...props}
    />
  );
}

export { Badge };
export type { BadgeProps };
