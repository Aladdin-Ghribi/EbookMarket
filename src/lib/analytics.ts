import { prisma } from "./prisma";

export async function getDashboardMetrics(ownerId: string) {
  const totals = await prisma.order.aggregate({
    where: { status: "paid", product: { ownerId } },
    _sum: { amount: true },
    _count: { id: true },
  });

  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - 6);
  start.setHours(0, 0, 0, 0);

  const recentOrders = await prisma.order.findMany({
    where: { status: "paid", createdAt: { gte: start }, product: { ownerId } },
    select: { amount: true, createdAt: true },
  });

  const daily = Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    date.setHours(0, 0, 0, 0);

    const next = new Date(date);
    next.setDate(date.getDate() + 1);

    const dayOrders = recentOrders.filter(
      (order) => order.createdAt >= date && order.createdAt < next
    );

    const total = dayOrders.reduce(
      (sum, order) => sum + Number(order.amount),
      0
    );

    return {
      label: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      total,
    };
  });

  return {
    totalSales: Number(totals._sum.amount || 0),
    orderCount: totals._count.id || 0,
    daily,
  };
}
