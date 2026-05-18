import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { listCategories } from "@/db/queries";
import { createProductAction } from "@/app/admin/products/actions";
import { ProductCoreFields } from "@/components/admin/product-core-fields";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Admin · New product" };

export default async function NewProductPage() {
  const categories = await listCategories();

  return (
    <div>
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-3 w-3" /> Back to products
      </Link>
      <header className="mb-8 mt-2 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight">New product</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Add the core details first. You can manage variants and images after saving.
        </p>
      </header>

      <form action={createProductAction} className="max-w-2xl space-y-6">
        <ProductCoreFields categories={categories} />
        <div className="flex gap-3">
          <Button type="submit" size="lg">Create product</Button>
          <Button type="reset" variant="outline" size="lg" asChild>
            <Link href="/admin/products">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
