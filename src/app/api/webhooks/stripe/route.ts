import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { createDownloadToken } from "@/lib/tokens";
import { sendOrderEmail } from "@/lib/email";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: "Webhook misconfigured" }, { status: 400 });
  }

  const payload = await request.text();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (error) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status !== "paid") {
      return NextResponse.json({ received: true });
    }

    const metadata = session.metadata || {};
    const orderId = metadata.orderId;
    const productId = metadata.productId;
    const customerEmail = (
      metadata.customerEmail || session.customer_details?.email || ""
    )
      .toLowerCase()
      .trim();

    if (!orderId || !productId || !customerEmail) {
      return NextResponse.json({ error: "Missing metadata" }, { status: 400 });
    }

    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { product: true },
    });

    if (existingOrder?.status === "paid") {
      return NextResponse.json({ received: true });
    }

    const product = existingOrder?.product
      ? existingOrder.product
      : await prisma.product.findUnique({ where: { id: productId } });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const { token, expiresAt } = createDownloadToken({
      orderId,
      productId,
      email: customerEmail,
    });

    const baseUrl = process.env.NEXTAUTH_URL;
    if (!baseUrl) {
      return NextResponse.json(
        { error: "Missing NEXTAUTH_URL" },
        { status: 500 }
      );
    }
    const downloadUrl = `${baseUrl}/api/download/${token}`;

    if (existingOrder) {
      await prisma.order.update({
        where: { id: existingOrder.id },
        data: {
          status: "paid",
          stripeSessionId: session.id,
          customerEmail,
          downloadToken: token,
          tokenExpiresAt: expiresAt,
          amount: product.price,
        },
      });
    } else {
      await prisma.order.create({
        data: {
          id: orderId,
          customerEmail,
          amount: product.price,
          stripeSessionId: session.id,
          status: "paid",
          downloadToken: token,
          tokenExpiresAt: expiresAt,
          productId: product.id,
        },
      });
    }

    await sendOrderEmail({
      to: customerEmail,
      productTitle: product.title,
      downloadUrl,
      expiresAt,
    });
  }

  if (event.type === "customer.subscription.deleted") {
    // Reserved for future subscription support.
  }

  return NextResponse.json({ received: true });
}
