import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { placeholderProducts } from "@/lib/placeholder-products";
import { prisma } from "@/lib/prisma";

function pickRandom<T>(items: T[], count: number) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const swap = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[swap]] = [copy[swap], copy[i]];
  }
  return copy.slice(0, count);
}

export default async function Home() {
  let products: {
    id: string;
    title: string;
    author: string;
    price: number;
    slug?: string;
    coverImageUrl?: string;
  }[] = [];

  try {
    const dbProducts = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
    });
    products = dbProducts.map((product) => ({
      id: product.id,
      title: product.title,
      author: product.author,
      price: Number(product.price),
      slug: product.slug,
      coverImageUrl: product.coverImageUrl,
    }));
  } catch (error) {
    products = [];
  }

  const featured =
    products.length > 0
      ? pickRandom(products, Math.min(products.length, 4))
      : pickRandom(placeholderProducts, 4);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-6 py-16">
      <section className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="flex flex-col gap-6">
          <p className="text-xs uppercase tracking-[0.4em] text-ink/50">
            Studio-grade knowledge
          </p>
          <h1 className="text-4xl font-semibold leading-tight text-ink md:text-6xl">
            A landing space for premium ebooks, designed for modern builders.
          </h1>
          <p className="max-w-xl text-lg text-ink/70">
            Ebook Market delivers handcrafted playbooks, tactical frameworks,
            and visual guides for ambitious creators. Purchase once, access
            instantly, and keep for life.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button asChild size="lg">
              <Link href="/store">Enter the store</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/purchases">Find my purchase</Link>
            </Button>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-3xl border border-ink/10 bg-gradient-to-br from-sand via-paper to-amber-50 p-10 shadow-[0_30px_80px_-55px_rgba(15,23,42,0.9)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(217,119,6,0.18),_transparent_60%)]" />
          <div className="relative flex flex-col gap-6">
            <p className="text-xs uppercase tracking-[0.4em] text-ink/50">
              What ships inside
            </p>
            <div className="grid gap-4 text-sm text-ink/70">
              <div className="rounded-2xl border border-ink/10 bg-paper/80 p-4">
                Step-by-step chapters with clear action blocks.
              </div>
              <div className="rounded-2xl border border-ink/10 bg-paper/80 p-4">
                Downloadable templates and swipe files.
              </div>
              <div className="rounded-2xl border border-ink/10 bg-paper/80 p-4">
                Instant access via secure Stripe checkout.
              </div>
            </div>
            <div className="rounded-2xl bg-ink px-6 py-4 text-paper">
              <p className="text-xs uppercase tracking-[0.4em] text-paper/70">
                Featured collection
              </p>
              <p className="text-xl font-semibold">Creative Systems Vol. 1</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-3xl border border-ink/10 bg-paper/80 p-8">
          <p className="text-xs uppercase tracking-[0.4em] text-ink/50">
            Made for teams
          </p>
          <h2 className="mt-4 text-3xl font-semibold text-ink">
            A focused catalog for builders, founders, and operators.
          </h2>
          <p className="mt-4 text-ink/70">
            Each release is structured for immediate execution, with layered
            checkpoints that keep your team aligned.
          </p>
        </div>
        <div className="rounded-3xl border border-ink/10 bg-gradient-to-br from-ink to-ink-strong p-8 text-paper">
          <p className="text-xs uppercase tracking-[0.4em] text-paper/70">
            Ready to browse?
          </p>
          <h2 className="mt-4 text-3xl font-semibold">
            Jump into the store and explore the full grid.
          </h2>
          <Button asChild size="lg" className="mt-6 bg-paper text-ink hover:bg-paper/90">
            <Link href="/store">Open store</Link>
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-ink/50">
              From the store
            </p>
            <h2 className="text-3xl font-semibold text-ink">
              Featured picks this week
            </h2>
          </div>
          <Button asChild variant="ghost">
            <Link href="/store">Browse the full store</Link>
          </Button>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              title={product.title}
              author={product.author}
              slug={product.slug}
              coverImageUrl={product.coverImageUrl}
              price={product.price}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
