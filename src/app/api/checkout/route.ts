import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";

const checkoutSchema = z.object({
  productId: z.string().min(1),
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { productId } = parsed.data;
  const normalizedEmail = session.user.email.toLowerCase().trim();
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { owner: true },
  });

  if (!product || !product.stripePriceId) {
    return NextResponse.json({ error: "Product not available" }, { status: 404 });
  }

  if (!product.owner?.stripeAccountId || !product.owner.stripeChargesEnabled) {
    return NextResponse.json(
      { error: "Seller has not connected Stripe" },
      { status: 400 }
    );
  }

  const order = await prisma.order.create({
    data: {
      customerEmail: normalizedEmail,
      amount: product.price,
      status: "pending",
      productId: product.id,
      stripeAccountId: product.owner.stripeAccountId,
    },
  });

  const baseUrl = process.env.NEXTAUTH_URL;
  if (!baseUrl) {
    return NextResponse.json({ error: "Missing NEXTAUTH_URL" }, { status: 500 });
  }

  const checkoutSession = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      line_items: [{ price: product.stripePriceId, quantity: 1 }],
      customer_email: normalizedEmail,
      success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/checkout/cancel`,
      payment_intent_data: {
        metadata: {
          orderId: order.id,
          productId: product.id,
          customerEmail: normalizedEmail,
        },
      },
      metadata: {
        orderId: order.id,
        productId: product.id,
        customerEmail: normalizedEmail,
      },
      custom_text: {
        submit: {
          message:
            "Refunds within 14 days for un-downloaded items. By purchasing you agree to the terms.",
        },
      },
      consent_collection: {
        terms_of_service: "required",
      },
    },
    {
      idempotencyKey: `checkout_${order.id}`,
      stripeAccount: product.owner.stripeAccountId,
    }
  );

  if (!checkoutSession.url) {
    return NextResponse.json(
      { error: "Unable to create checkout session" },
      { status: 500 }
    );
  }

  await prisma.order.update({
    where: { id: order.id },
    data: { stripeSessionId: checkoutSession.id },
  });

  return NextResponse.json({ url: checkoutSession.url });
}
