"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type ProductFormProps = {
  product?: {
    id: string;
    title: string;
    author: string;
    price: number;
    description: string;
    authorBio?: string | null;
    highlights?: string[];
    details?: string[];
    toc?: string[];
    faqs?: { question: string; answer: string }[];
    reviews?: { name: string; role: string; quote: string }[];
    coverImageUrl: string;
  };
};

function joinLines(items?: string[]) {
  return items?.join("\n") || "";
}

function joinFaqs(items?: { question: string; answer: string }[]) {
  if (!items || items.length === 0) {
    return "";
  }
  return items.map((item) => `${item.question} | ${item.answer}`).join("\n");
}

function joinReviews(
  items?: { name: string; role: string; quote: string }[]
) {
  if (!items || items.length === 0) {
    return "";
  }
  return items
    .map((item) => `${item.name} | ${item.role} | ${item.quote}`)
    .join("\n");
}

export function ProductForm({ product }: ProductFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    if (product?.id) {
      formData.set("productId", product.id);
    }

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Unable to save product");
      }

      router.push("/admin/products");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <label className="mb-2 block text-sm font-semibold text-ink">Title</label>
        <Input name="title" required defaultValue={product?.title} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-ink">Author</label>
        <Input name="author" required defaultValue={product?.author} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-ink">Price (USD)</label>
        <Input
          name="price"
          type="number"
          step="0.01"
          min="1"
          required
          defaultValue={product?.price}
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-ink">Description</label>
        <Textarea name="description" required defaultValue={product?.description} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-ink">
          Author bio
        </label>
        <Textarea name="authorBio" defaultValue={product?.authorBio || ""} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-ink">
          Highlights (one per line)
        </label>
        <Textarea
          name="highlights"
          defaultValue={joinLines(product?.highlights)}
          placeholder="Strategic frameworks and step-by-step playbooks."
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-ink">
          Details list (one per line)
        </label>
        <Textarea
          name="details"
          defaultValue={joinLines(product?.details)}
          placeholder="Format: PDF + EPUB"
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-ink">
          Table of contents (one per line)
        </label>
        <Textarea
          name="toc"
          defaultValue={joinLines(product?.toc)}
          placeholder="Welcome and how to use this guide"
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-ink">
          FAQs (Question | Answer per line)
        </label>
        <Textarea
          name="faqs"
          defaultValue={joinFaqs(product?.faqs)}
          placeholder="Is the download instant? | Yes. As soon as payment clears."
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-ink">
          Reviews (Name | Role | Quote per line)
        </label>
        <Textarea
          name="reviews"
          defaultValue={joinReviews(product?.reviews)}
          placeholder="Ari Blake | Product Lead | A crisp, practical guide."
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-ink">
          Cover image
        </label>
        <Input name="cover" type="file" accept="image/*" />
        {product?.coverImageUrl && (
          <p className="mt-2 text-xs text-ink/60">
            Current cover: {product.coverImageUrl}
          </p>
        )}
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-ink">
          Ebook file (PDF, EPUB)
        </label>
        <Input name="ebook" type="file" accept=".pdf,.epub" />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button type="submit" disabled={loading}>
        {loading ? "Saving..." : "Save product"}
      </Button>
    </form>
  );
}
