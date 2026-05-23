import Image from "next/image";
import { notFound } from "next/navigation";
import { CheckoutForm } from "@/components/checkout-form";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { placeholderProducts } from "@/lib/placeholder-products";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export default async function ProductDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!slug) {
    notFound();
  }

  const product = await prisma.product.findUnique({
    where: { slug },
  });

  const placeholder = placeholderProducts.find((item) => item.slug === slug);

  if (!product && !placeholder) {
    notFound();
  }

  const defaultToc = [
    "Welcome and how to use this guide",
    "Core framework and execution loop",
    "Templates and worksheets",
    "Implementation checklist",
  ];
  const defaultFaqs = [
    {
      question: "Is the download instant?",
      answer: "Yes. As soon as payment clears, you get instant access.",
    },
    {
      question: "Can I use it on multiple devices?",
      answer: "Absolutely. PDF + EPUB are included for all your devices.",
    },
    {
      question: "Is there a refund policy?",
      answer:
        "Refunds are available within 14 days for un-downloaded purchases.",
    },
  ];
  const defaultReviews = [
    {
      name: "Ari Blake",
      role: "Product Lead",
      quote:
        "A crisp, practical guide. The templates made our weekly planning effortless.",
    },
    {
      name: "Mina Patel",
      role: "Founder",
      quote:
        "We shipped our launch in half the time. The framework is gold.",
    },
  ];
  const defaultHighlights = [
    "Strategic frameworks and step-by-step playbooks.",
    "Downloadable worksheets and templates.",
    "Access on desktop, tablet, and phone.",
  ];
  const defaultDetails = [
    "Format: PDF + EPUB",
    "Delivery: Instant download",
    "License: Personal use",
  ];
  const defaultAuthorBio =
    "A focused creator known for building systems that turn ideas into consistent output.";

  const normalizeStringArray = (value: unknown, fallback: string[]) =>
    Array.isArray(value) && value.every((item) => typeof item === "string")
      ? (value as string[])
      : fallback;

  const normalizeFaqs = (
    value: unknown,
    fallback: { question: string; answer: string }[]
  ) =>
    Array.isArray(value)
      ? (value as { question: string; answer: string }[]).filter(
          (item) =>
            item && typeof item.question === "string" && typeof item.answer === "string"
        )
      : fallback;

  const normalizeReviews = (
    value: unknown,
    fallback: { name: string; role: string; quote: string }[]
  ) =>
    Array.isArray(value)
      ? (value as { name: string; role: string; quote: string }[]).filter(
          (item) =>
            item &&
            typeof item.name === "string" &&
            typeof item.role === "string" &&
            typeof item.quote === "string"
        )
      : fallback;

  const display = product
    ? {
        id: product.id,
        slug: product.slug,
        title: product.title,
        author: product.author,
        price: Number(product.price),
        description: product.description,
        preview: product.description.slice(0, 280),
        coverImageUrl: product.coverImageUrl,
        stripePriceId: product.stripePriceId,
        highlights: normalizeStringArray(product.highlights, defaultHighlights),
        details: normalizeStringArray(product.details, defaultDetails),
        toc: normalizeStringArray(product.toc, defaultToc),
        faqs: normalizeFaqs(product.faqs, defaultFaqs),
        reviews: normalizeReviews(product.reviews, defaultReviews),
        authorBio: product.authorBio || defaultAuthorBio,
        isPlaceholder: false,
      }
    : {
        id: placeholder!.id,
        slug: placeholder!.slug,
        title: placeholder!.title,
        author: placeholder!.author,
        price: placeholder!.price,
        description: placeholder!.description,
        preview: placeholder!.preview,
        coverImageUrl: undefined,
        stripePriceId: null,
        highlights: placeholder!.highlights,
        details: placeholder!.details,
        toc: defaultToc,
        faqs: defaultFaqs,
        reviews: defaultReviews,
        authorBio: placeholder!.authorBio,
        isPlaceholder: true,
      };

  const preview = display.preview || display.description.slice(0, 280);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-6 py-16">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-ink/10 bg-sand shadow-[0_30px_60px_-40px_rgba(15,23,42,0.6)]">
          {display.coverImageUrl ? (
            <Image
              src={display.coverImageUrl}
              alt={display.title}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-ink/10 via-sand to-paper text-center">
              <p className="text-xs uppercase tracking-[0.4em] text-ink/50">
                Studio Preview
              </p>
              <p className="mt-4 max-w-[80%] text-2xl font-semibold text-ink">
                {display.title}
              </p>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-3">
            <Badge>{display.isPlaceholder ? "Preview" : "Digital ebook"}</Badge>
            <span className="text-xs uppercase tracking-[0.4em] text-ink/40">
              {display.author}
            </span>
          </div>
          <h1 className="text-4xl font-semibold text-ink">{display.title}</h1>
          <p className="text-lg text-ink/70">{display.description}</p>
          <Card className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <p className="text-sm uppercase tracking-[0.3em] text-ink/50">
                Price
              </p>
              <p className="text-xl font-semibold text-ink">
                {formatPrice(display.price)}
              </p>
            </div>
            {display.isPlaceholder ? (
              <p className="text-sm text-ink/60">
                Preview only. Add this ebook in the admin dashboard to enable
                checkout.
              </p>
            ) : display.stripePriceId ? (
              <CheckoutForm
                productId={display.id}
                returnUrl={`/product/${display.slug}`}
              />
            ) : (
              <p className="text-sm text-ink/60">
                Checkout is not available yet. Please check back soon.
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3 text-xs text-ink/50">
              <span className="uppercase tracking-[0.3em]">Payments</span>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-3 py-1">
                  <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">
                    <rect width="20" height="14" rx="3" fill="#0E1420" />
                    <rect x="2" y="3" width="9" height="2" rx="1" fill="#F8F4EC" />
                    <circle cx="14" cy="9" r="2" fill="#F8F4EC" />
                  </svg>
                  <span>Card</span>
                </div>
                <div className="flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-3 py-1">
                  <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">
                    <rect width="20" height="14" rx="3" fill="#D97706" />
                    <path d="M4 9h12" stroke="#F8F4EC" strokeWidth="1.4" strokeLinecap="round" />
                    <path d="M6 5h8" stroke="#F8F4EC" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                  <span>Wallet</span>
                </div>
                <div className="flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-3 py-1">
                  <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">
                    <rect width="20" height="14" rx="3" fill="#1F2937" />
                    <path d="M6 7h8" stroke="#F8F4EC" strokeWidth="1.4" strokeLinecap="round" />
                    <path d="M10 4v6" stroke="#F8F4EC" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                  <span>Bank</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-ink/50">
              Secure Stripe checkout. Download link is valid for 1 hour after
              purchase.
            </p>
          </Card>
        </div>
      </div>
      <section className="grid gap-6 rounded-3xl border border-ink/10 bg-paper/70 p-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-ink/50">
            Author spotlight
          </p>
          <h2 className="mt-4 text-2xl font-semibold text-ink">
            {display.author}
          </h2>
          <p className="mt-3 text-sm text-ink/70">
            {display.authorBio}
          </p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-sand/70 p-6 text-sm text-ink/70">
          <p className="font-semibold text-ink">What you will get</p>
          <ul className="mt-3 space-y-2">
            {display.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>
      <section className="grid gap-6 rounded-3xl border border-ink/10 bg-paper/70 p-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-ink/50">
            Sample preview
          </p>
          <p className="mt-4 text-lg text-ink/70">{preview}...</p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-paper p-6 text-sm text-ink/70">
          <p className="font-semibold text-ink">Details</p>
          <ul className="mt-3 space-y-2">
            {display.details.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>
      <section className="grid gap-6 rounded-3xl border border-ink/10 bg-paper/70 p-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-ink/50">
            Table of contents
          </p>
          <ul className="mt-4 space-y-2 text-sm text-ink/70">
            {display.toc.map((item) => (
              <li key={item} className="rounded-full border border-ink/10 bg-paper px-4 py-2">
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-sand/70 p-6 text-sm text-ink/70">
          <p className="font-semibold text-ink">Reader feedback</p>
          <div className="mt-4 space-y-4">
            {display.reviews.map((review) => (
              <div key={review.name} className="rounded-2xl bg-paper p-4">
                <p className="text-sm text-ink/70">“{review.quote}”</p>
                <p className="mt-2 text-xs uppercase tracking-[0.3em] text-ink/50">
                  {review.name} • {review.role}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="rounded-3xl border border-ink/10 bg-paper/70 p-8">
        <p className="text-xs uppercase tracking-[0.4em] text-ink/50">FAQ</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {display.faqs.map((item) => (
            <div key={item.question} className="rounded-2xl border border-ink/10 bg-paper p-4 text-sm text-ink/70">
              <p className="font-semibold text-ink">{item.question}</p>
              <p className="mt-2">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
