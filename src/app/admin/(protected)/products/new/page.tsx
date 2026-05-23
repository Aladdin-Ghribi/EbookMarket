import { ProductForm } from "@/components/admin/product-form";
import { Card } from "@/components/ui/card";

export default function NewProductPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-ink/50">
          New product
        </p>
        <h2 className="text-2xl font-semibold text-ink">Create ebook</h2>
      </div>
      <Card>
        <ProductForm />
      </Card>
    </div>
  );
}
