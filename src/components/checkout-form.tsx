"use client";

import { useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function CheckoutForm({
  productId,
  returnUrl,
}: {
  productId: string;
  returnUrl?: string;
}) {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Unable to start checkout");
      }

      const data = (await response.json()) as { url: string };
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
      setLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <Button disabled size="lg">
        Checking account...
      </Button>
    );
  }

  if (!session?.user?.email) {
    return (
      <Button
        size="lg"
        type="button"
        onClick={() => signIn(undefined, { callbackUrl: returnUrl || "/auth" })}
      >
        Sign in to purchase
      </Button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p className="text-xs uppercase tracking-[0.3em] text-ink/50">
        Purchasing as
      </p>
      <p className="text-sm font-semibold text-ink">{session.user.email}</p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button disabled={loading} type="submit" size="lg">
        {loading ? "Redirecting..." : "Buy with Stripe"}
      </Button>
    </form>
  );
}
