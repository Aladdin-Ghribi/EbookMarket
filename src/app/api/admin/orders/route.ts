import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Order, Product } from "@prisma/client";
import { requireAdminSession } from "@/lib/auth";
import { stripe } from "@/lib/stripe";

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { product: { ownerId: session.user.id } },
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });

  const serialized = orders.map((order) => ({
    ...order,
    amount: Number(order.amount),
    product: order.product
      ? ({
          ...order.product,
          price: Number(order.product.price),
        } as Product)
      : null,
  })) as (Order & { product: Product | null; amount: number })[];

  return NextResponse.json(serialized);
}

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const orderId = body?.orderId as string | undefined;
  if (!orderId) {
    return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { product: true },
  });
  if (
    !order ||
    order.product.ownerId !== session.user.id ||
    order.status !== "paid" ||
    !order.stripeSessionId ||
    !order.stripeAccountId
  ) {
    return NextResponse.json({ error: "Order not refundable" }, { status: 400 });
  }

  const sessionData = await stripe.checkout.sessions.retrieve(
    order.stripeSessionId,
    { stripeAccount: order.stripeAccountId }
  );
  const paymentIntent = sessionData.payment_intent as string | null;

  if (!paymentIntent) {
    return NextResponse.json({ error: "Payment intent missing" }, { status: 400 });
  }

  await stripe.refunds.create(
    { payment_intent: paymentIntent },
    {
      idempotencyKey: `refund_${order.id}`,
      stripeAccount: order.stripeAccountId,
    }
  );

  await prisma.order.update({
    where: { id: order.id },
    data: { status: "refunded" },
  });

  return NextResponse.json({ ok: true });
}
