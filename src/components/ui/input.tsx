import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-xl border border-ink/10 bg-paper px-4 text-sm text-ink placeholder:text-ink/50 focus:border-ink/40 focus:outline-none focus:ring-2 focus:ring-ink/20",
        className
      )}
      {...props}
    />
  );
}
