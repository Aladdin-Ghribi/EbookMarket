import Link from "next/link";
import { Card } from "@/components/ui/card";

export default function CheckoutCancel() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-20 text-center">
      <Card className="flex flex-col gap-4">
        <p className="text-xs uppercase tracking-[0.4em] text-ink/50">
          Checkout cancelled
        </p>
        <h1 className="text-3xl font-semibold text-ink">
          Your cart is still waiting
        </h1>
        <p className="text-ink/70">
          You can return to the catalog anytime to complete your purchase.
        </p>
        <Link href="/" className="text-sm font-semibold text-ink">
          Back to store
        </Link>
      </Card>
    </div>
  );
}
