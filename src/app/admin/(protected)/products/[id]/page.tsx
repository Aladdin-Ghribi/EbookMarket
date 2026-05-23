import { notFound } from "next/navigation";
import { DeleteProductButton } from "@/components/admin/delete-product-button";
import { ProductForm } from "@/components/admin/product-form";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export default async function EditProductPage({
  params,
}: {
  params: { id: string };
}) {
  const product = await prisma.product.findUnique({
    where: { id: params.id },
  });

  if (!product) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-ink/50">
          Edit product
        </p>
        <h2 className="text-2xl font-semibold text-ink">{product.title}</h2>
      </div>
      <Card className="flex flex-col gap-6">
        <ProductForm
          product={{
            id: product.id,
            title: product.title,
            author: product.author,
            price: Number(product.price),
            description: product.description,
            authorBio: product.authorBio,
            highlights: Array.isArray(product.highlights)
              ? (product.highlights as string[])
              : [],
            details: Array.isArray(product.details)
              ? (product.details as string[])
              : [],
            toc: Array.isArray(product.toc) ? (product.toc as string[]) : [],
            faqs: Array.isArray(product.faqs)
              ? (product.faqs as { question: string; answer: string }[])
              : [],
            reviews: Array.isArray(product.reviews)
              ? (product.reviews as { name: string; role: string; quote: string }[])
              : [],
            coverImageUrl: product.coverImageUrl,
          }}
        />
        <div className="mt-6 border-t border-ink/10 pt-6">
          <DeleteProductButton productId={product.id} />
        </div>
      </Card>
    </div>
  );
}
