import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export default async function AdminProductsPage() {
  const session = await requireAdminSession();
  if (!session) {
    return null;
  }

  const products = await prisma.product.findMany({
    where: { ownerId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-ink/50">
            Catalog
          </p>
          <h2 className="text-2xl font-semibold text-ink">Products</h2>
        </div>
        <Button asChild>
          <Link href="/admin/products/new">Add product</Link>
        </Button>
      </div>
      {products.length === 0 ? (
        <Card className="text-center text-ink/60">
          No products yet. Create your first ebook.
        </Card>
      ) : (
        <div className="grid gap-4">
          {products.map((product) => (
            <Card key={product.id} className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-ink/50">
                    {product.author}
                  </p>
                  <p className="text-lg font-semibold text-ink">
                    {product.title}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-ink">
                    {formatPrice(Number(product.price))}
                  </span>
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="rounded-full border border-ink/20 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-ink/70 transition hover:border-ink"
                  >
                    Edit
                  </Link>
                </div>
              </div>
              <p className="text-xs text-ink/50">Slug: {product.slug}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
