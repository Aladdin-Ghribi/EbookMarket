import Link from "next/link";
import { getServerSession } from "next-auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export default async function PurchasesPage() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.toLowerCase().trim();

  const orders = email
    ? await prisma.order.findMany({
        where: { customerEmail: email, status: "paid" },
        include: { product: true },
        orderBy: { createdAt: "desc" },
      })
    : [];

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-6 py-16">
      <div className="flex flex-col gap-4">
        <p className="text-xs uppercase tracking-[0.4em] text-ink/50">
          Library access
        </p>
        <h1 className="text-3xl font-semibold text-ink">My purchases</h1>
        <p className="text-ink/70">
          Sign in to see your ebook downloads and order history.
        </p>
      </div>
      {!email && (
        <Card className="flex flex-col items-center gap-4 text-center text-ink/60">
          <p>You need to sign in to view your purchases.</p>
          <Button asChild>
            <Link href="/auth">Sign in</Link>
          </Button>
        </Card>
      )}
      {email && orders.length === 0 && (
        <Card className="text-center text-ink/60">
          No purchases found for {email}.
        </Card>
      )}
      {email && orders.length > 0 && (
        <div className="grid gap-4">
          {orders.map((order) => (
            <Card key={order.id} className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-ink/50">
                    {order.product.author}
                  </p>
                  <p className="text-lg font-semibold text-ink">
                    {order.product.title}
                  </p>
                  <p className="text-sm text-ink/60">
                    {formatPrice(Number(order.amount))} • Purchased on{" "}
                    {order.createdAt.toLocaleDateString()}
                  </p>
                </div>
                {order.downloadToken && (
                  <Link
                    className="rounded-full border border-ink/20 px-5 py-2 text-sm font-semibold text-ink transition hover:border-ink"
                    href={`/api/download/${order.downloadToken}`}
                  >
                    Download
                  </Link>
                )}
              </div>
              {order.tokenExpiresAt && (
                <p className="text-xs text-ink/50">
                  Download link expires at {order.tokenExpiresAt.toLocaleString()}.
                </p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
