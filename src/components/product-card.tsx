import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";

export function ProductCard(props: {
  id: string;
  title: string;
  author: string;
  slug?: string;
  href?: string;
  coverImageUrl?: string;
  price: number;
}) {
  const { title, author, slug, href, coverImageUrl, price } = props;
  const productHref = href ?? (slug ? `/product/${slug}` : undefined);

  return (
    <Card className="group flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-ink/10 bg-sand">
        {coverImageUrl ? (
          <Image
            src={coverImageUrl}
            alt={title}
            fill
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-ink/10 via-sand to-paper text-center">
            <p className="text-xs uppercase tracking-[0.4em] text-ink/50">
              Preview
            </p>
            <p className="mt-3 text-lg font-semibold text-ink">{title}</p>
          </div>
        )}
      </div>
      <div className="mt-5 flex flex-1 flex-col gap-2">
        <p className="text-xs uppercase tracking-[0.3em] text-ink/50">
          {author}
        </p>
        <h3 className="text-lg font-semibold text-ink">{title}</h3>
        <div className="mt-auto flex items-center justify-between text-sm font-semibold">
          <span className="text-ink">{formatPrice(price)}</span>
          {productHref ? (
            <Link
              href={productHref}
              className="rounded-full border border-ink/20 px-4 py-1 text-xs uppercase tracking-widest text-ink/70 transition hover:border-ink hover:text-ink"
            >
              View
            </Link>
          ) : (
            <span className="rounded-full border border-ink/10 px-4 py-1 text-xs uppercase tracking-widest text-ink/40">
              Preview
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
