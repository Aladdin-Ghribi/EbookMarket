import * as React from "react";
import { cn } from "@/lib/utils";

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-[120px] w-full rounded-xl border border-ink/10 bg-paper px-4 py-3 text-sm text-ink placeholder:text-ink/50 focus:border-ink/40 focus:outline-none focus:ring-2 focus:ring-ink/20",
        className
      )}
      {...props}
    />
  );
}
