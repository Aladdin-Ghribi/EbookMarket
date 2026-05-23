import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-ink/10 bg-paper/90 p-6 shadow-[0_12px_40px_-24px_rgba(15,23,42,0.5)]",
        className
      )}
      {...props}
    />
  );
}
