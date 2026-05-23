import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { RefundButton } from "@/components/admin/refund-button";
import { requireAdminSession } from "@/lib/auth";

export default async function AdminOrdersPage() {
  const session = await requireAdminSession();
  if (!session) {
    return null;
  }

  const orders = await prisma.order.findMany({
    where: { product: { ownerId: session.user.id } },
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-ink/50">
          Orders
        </p>
        <h2 className="text-2xl font-semibold text-ink">Purchases</h2>
      </div>
      {orders.length === 0 ? (
        <Card className="text-center text-ink/60">
          No orders yet.
        </Card>
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <Card key={order.id} className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-ink/50">
                    {order.customerEmail}
                  </p>
                  <p className="text-lg font-semibold text-ink">
                    {order.product.title}
                  </p>
                  <p className="text-sm text-ink/60">
                    {formatPrice(Number(order.amount))} • {order.status}
                  </p>
                </div>
                {order.status === "paid" && (
                  <RefundButton orderId={order.id} />
                )}
              </div>
              <p className="text-xs text-ink/50">
                Order ID: {order.id} • {order.createdAt.toLocaleString()}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
