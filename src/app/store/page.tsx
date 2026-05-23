import { ProductCard } from "@/components/product-card";
import { placeholderProducts } from "@/lib/placeholder-products";
import { prisma } from "@/lib/prisma";

export default async function StorePage() {
  let products: {
    id: string;
    title: string;
    author: string;
    price: number;
    slug?: string;
    coverImageUrl?: string;
  }[] = [];
  let usingPlaceholders = false;

  try {
    const dbProducts = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
    });

    if (dbProducts.length > 0) {
      products = dbProducts.map((product) => ({
        id: product.id,
        title: product.title,
        author: product.author,
        price: Number(product.price),
        slug: product.slug,
        coverImageUrl: product.coverImageUrl,
      }));
    } else {
      usingPlaceholders = true;
    }
  } catch (error) {
    usingPlaceholders = true;
  }

  if (usingPlaceholders) {
    products = placeholderProducts;
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-16">
      <div className="flex flex-col gap-4">
        <p className="text-xs uppercase tracking-[0.4em] text-ink/50">Store</p>
        <h1 className="text-4xl font-semibold text-ink">Explore the catalog</h1>
        <p className="max-w-2xl text-lg text-ink/70">
          A curated grid of ebooks, frameworks, and guides. Browse the
          collection and start with a signature release.
        </p>
        {usingPlaceholders && (
          <p className="rounded-full bg-ink/5 px-4 py-2 text-xs uppercase tracking-[0.3em] text-ink/60">
            Showing placeholder products until you add your first ebook.
          </p>
        )}
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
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
    </div>
  );
}
