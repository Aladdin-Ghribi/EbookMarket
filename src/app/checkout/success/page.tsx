import Link from "next/link";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export default async function CheckoutSuccess({
  searchParams,
}: {
  searchParams: { session_id?: string };
}) {
  const sessionId = searchParams.session_id;
  const order = sessionId
    ? await prisma.order.findFirst({
        where: { stripeSessionId: sessionId },
        include: { product: true },
      })
    : null;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-20 text-center">
      <Card className="flex flex-col gap-4">
        <p className="text-xs uppercase tracking-[0.4em] text-ink/50">
          Payment received
        </p>
        <h1 className="text-3xl font-semibold text-ink">
          Your ebook is ready
        </h1>
        {order ? (
          <>
            <p className="text-ink/70">
              Access {order.product.title} now or from your purchases page.
            </p>
            {order.downloadToken && (
              <Link
                href={`/api/download/${order.downloadToken}`}
                className="mx-auto rounded-full bg-ink px-6 py-3 text-sm font-semibold text-paper"
              >
                Download now
              </Link>
            )}
            <Link
              href={`/purchases?email=${encodeURIComponent(order.customerEmail)}`}
              className="text-sm font-semibold text-ink/70"
            >
              Go to My Purchases
            </Link>
          </>
        ) : (
          <>
            <p className="text-ink/70">
              We are processing your order. The download link will also be sent
              to your email.
            </p>
            <Link href="/purchases" className="text-sm font-semibold text-ink">
              Visit My Purchases
            </Link>
          </>
        )}
      </Card>
    </div>
  );
}
