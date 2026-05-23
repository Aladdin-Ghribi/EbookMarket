import { Card } from "@/components/ui/card";
import { SalesChart } from "@/components/admin/sales-chart";
import { StripeConnectCard } from "@/components/admin/stripe-connect-card";
import { getDashboardMetrics } from "@/lib/analytics";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export default async function AdminDashboard() {
  const session = await requireAdminSession();
  if (!session) {
    return null;
  }

  const [metrics, admin] = await Promise.all([
    getDashboardMetrics(session.user.id),
    prisma.user.findUnique({ where: { id: session.user.id } }),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <p className="text-xs uppercase tracking-[0.3em] text-ink/50">
            Total sales
          </p>
          <p className="mt-4 text-3xl font-semibold text-ink">
            {formatPrice(metrics.totalSales)}
          </p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-[0.3em] text-ink/50">
            Orders
          </p>
          <p className="mt-4 text-3xl font-semibold text-ink">
            {metrics.orderCount}
          </p>
        </Card>
      </div>
      <StripeConnectCard
        status={{
          accountId: admin?.stripeAccountId || null,
          chargesEnabled: admin?.stripeChargesEnabled || false,
          detailsSubmitted: admin?.stripeDetailsSubmitted || false,
        }}
      />
      <SalesChart data={metrics.daily} />
    </div>
  );
}
