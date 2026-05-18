import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Plus, Search } from "lucide-react";
import { listAllProductsAdmin } from "@/db/queries";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Admin · Products" };

type SP = Promise<{ q?: string }>;

export default async function AdminProductsPage({ searchParams }: { searchParams: SP }) {
  const { q } = await searchParams;
  const items = await listAllProductsAdmin({ q });

  return (
    <div>
      <header className="mb-8 flex items-center justify-between border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Products</h1>
          <p className="mt-2 text-sm text-muted-foreground">{items.length} products</p>
        </div>
        <Button asChild>
          <Link href="/admin/products/new"><Plus /> Add product</Link>
        </Button>
      </header>

      <form className="mb-6 max-w-md">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Search products..."
            className="h-10 w-full rounded-md border bg-background pl-10 pr-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
      </form>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed py-16 text-center">
          <p className="text-muted-foreground">No products found.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr className="text-left">
                <th className="p-3 font-medium">Product</th>
                <th className="p-3 font-medium">Category</th>
                <th className="p-3 font-medium text-right">Price</th>
                <th className="p-3 font-medium text-right">Stock</th>
                <th className="p-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {items.map((p) => (
                <tr key={p.id}>
                  <td className="p-3">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="flex items-center gap-3 hover:underline"
                    >
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-secondary">
                        {p.imageUrl ? (
                          <Image src={p.imageUrl} alt={p.name} fill className="object-cover" sizes="48px" />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{p.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{p.slug}</p>
                      </div>
                    </Link>
                  </td>
                  <td className="p-3 text-muted-foreground">{p.categoryName ?? "—"}</td>
                  <td className="p-3 text-right tabular-nums">
                    {formatPrice(p.basePriceCents, p.currency)}
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    <span className={p.totalStock != null && p.totalStock < 10 ? "text-amber-700" : ""}>
                      {p.totalStock ?? 0}
                    </span>
                    <span className="ml-1 text-xs text-muted-foreground">
                      ({p.variantCount ?? 0} variants)
                    </span>
                  </td>
                  <td className="p-3">
                    {p.isActive ? (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
                        Active
                      </span>
                    ) : (
                      <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-xs font-medium text-zinc-700">
                        Draft
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
