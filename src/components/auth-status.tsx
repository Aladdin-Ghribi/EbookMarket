"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function AuthStatus() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <span className="text-xs text-ink/50">Loading...</span>;
  }

  if (!session?.user) {
    return (
      <Link className="transition hover:-translate-y-0.5 hover:text-ink" href="/auth">
        Sign in
      </Link>
    );
  }

  const destination =
    session.user.role === "admin" ? "/admin/dashboard" : "/profile";

  return (
    <div className="flex items-center gap-3 text-xs text-ink/60">
      <Link
        href={destination}
        className="font-semibold text-ink/80 transition hover:-translate-y-0.5 hover:text-ink"
      >
        {session.user.username || session.user.name || session.user.email}
      </Link>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={() => signOut({ callbackUrl: "/" })}
      >
        Sign out
      </Button>
    </div>
  );
}
