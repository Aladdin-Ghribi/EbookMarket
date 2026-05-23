import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { Product } from "@prisma/client";
import { requireAdminSession } from "@/lib/auth";
import { saveCoverImage, saveEbookFile } from "@/lib/storage";
import { ensureUniqueSlug, slugify } from "@/lib/slug";
import { stripe } from "@/lib/stripe";

const productSchema = z.object({
  title: z.string().min(2),
  author: z.string().min(2),
  price: z.number().positive(),
  description: z.string().min(10),
});

function parseLines(value: FormDataEntryValue | null) {
  if (!value) {
    return [] as string[];
  }
  return value
    .toString()
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseFaqs(value: FormDataEntryValue | null) {
  const lines = parseLines(value);
  return lines
    .map((line) => line.split("|").map((part) => part.trim()))
    .filter((parts) => parts.length >= 2)
    .map(([question, answer]) => ({ question, answer }));
}

function parseReviews(value: FormDataEntryValue | null) {
  const lines = parseLines(value);
  return lines
    .map((line) => line.split("|").map((part) => part.trim()))
    .filter((parts) => parts.length >= 3)
    .map(([name, role, quote]) => ({ name, role, quote }));
}

function serializeProduct(product: Product) {
  return {
    ...product,
    price: Number(product.price),
  };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const slug = url.searchParams.get("slug");

  if (slug) {
    const product = await prisma.product.findUnique({ where: { slug } });
    if (!product) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(serializeProduct(product));
  }

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(products.map(serializeProduct));
}

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!admin?.stripeAccountId || !admin.stripeChargesEnabled) {
    return NextResponse.json(
      { error: "Connect Stripe before adding products" },
      { status: 400 }
    );
  }

  const formData = await request.formData();
  const productId = formData.get("productId")?.toString() || null;
  const title = formData.get("title")?.toString() || "";
  const author = formData.get("author")?.toString() || "";
  const description = formData.get("description")?.toString() || "";
  const authorBio = formData.get("authorBio")?.toString().trim() || null;
  const priceValue = Number(formData.get("price"));
  const highlights = parseLines(formData.get("highlights"));
  const details = parseLines(formData.get("details"));
  const toc = parseLines(formData.get("toc"));
  const faqs = parseFaqs(formData.get("faqs"));
  const reviews = parseReviews(formData.get("reviews"));

  const parsed = productSchema.safeParse({
    title,
    author,
    price: priceValue,
    description,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product data" },
      { status: 400 }
    );
  }

  const existing = productId
    ? await prisma.product.findUnique({ where: { id: productId } })
    : null;

  if (productId && !existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  if (existing && existing.ownerId !== admin.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const coverFile = formData.get("cover");
  const ebookFile = formData.get("ebook");

  if (!existing && !(coverFile instanceof File)) {
    return NextResponse.json({ error: "Cover image is required" }, { status: 400 });
  }

  if (!existing && !(ebookFile instanceof File)) {
    return NextResponse.json({ error: "Ebook file is required" }, { status: 400 });
  }

  let coverImageUrl = existing?.coverImageUrl || "";
  let fileUrl = existing?.fileUrl || "";

  if (coverFile instanceof File && coverFile.size > 0) {
    coverImageUrl = await saveCoverImage(coverFile);
  }

  if (ebookFile instanceof File && ebookFile.size > 0) {
    fileUrl = await saveEbookFile(ebookFile);
  }

  const baseSlug = slugify(title);
  const slug =
    existing && existing.title === title
      ? existing.slug
      : await ensureUniqueSlug(baseSlug, async (candidate) => {
          const match = await prisma.product.findUnique({
            where: { slug: candidate },
            select: { id: true },
          });
          return !match;
        });

  const data = {
    title,
    author,
    description,
    authorBio,
    highlights,
    details,
    toc,
    faqs,
    reviews,
    price: priceValue,
    slug,
    coverImageUrl,
    fileUrl,
    ownerId: existing?.ownerId || admin.id,
  };

  const product = existing
    ? await prisma.product.update({
        where: { id: existing.id },
        data,
      })
    : await prisma.product.create({ data });

  const priceInCents = Math.round(priceValue * 100);

  let stripeProductId = product.stripeProductId;
  if (!stripeProductId) {
    const stripeProduct = await stripe.products.create(
      {
        name: product.title,
        description: product.description.slice(0, 500),
        metadata: { productId: product.id },
      },
      {
        idempotencyKey: `product_${product.id}`,
        stripeAccount: admin.stripeAccountId,
      }
    );
    stripeProductId = stripeProduct.id;
  } else {
    await stripe.products.update(
      stripeProductId,
      {
        name: product.title,
        description: product.description.slice(0, 500),
        metadata: { productId: product.id },
      },
      {
        idempotencyKey: `product_${product.id}_update`,
        stripeAccount: admin.stripeAccountId,
      }
    );
  }

  let stripePriceId = product.stripePriceId;
  if (!stripePriceId || priceValue !== Number(existing?.price || 0)) {
    const stripePrice = await stripe.prices.create(
      {
        product: stripeProductId,
        unit_amount: priceInCents,
        currency: "usd",
        metadata: { productId: product.id },
      },
      {
        idempotencyKey: `price_${product.id}_${priceInCents}`,
        stripeAccount: admin.stripeAccountId,
      }
    );
    stripePriceId = stripePrice.id;
  }

  const updated = await prisma.product.update({
    where: { id: product.id },
    data: { stripeProductId, stripePriceId },
  });

  return NextResponse.json(serializeProduct(updated));
}

export async function DELETE(request: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const productId = body?.productId as string | undefined;

  if (!productId) {
    return NextResponse.json({ error: "Missing productId" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  await prisma.product.delete({ where: { id: productId } });
  return NextResponse.json({ ok: true });
}
