"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function RefundButton({ orderId }: { orderId: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRefund = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Refund failed");
      }

      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Refund failed");
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-start gap-2">
      <Button variant="ghost" onClick={handleRefund} disabled={loading}>
        {loading ? "Refunding..." : "Refund"}
      </Button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}
