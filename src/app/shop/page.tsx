import type { Metadata } from "next";
import { listCategories, listProducts, type ListSort } from "@/db/queries";
import { ProductCard } from "@/components/product-card";
import { CategoryFilter } from "@/components/catalog/category-filter";
import { SortSelect } from "@/components/catalog/sort-select";
import { Pagination } from "@/components/catalog/pagination";

export const metadata: Metadata = {
  title: "Shop All",
  description: "Browse tracksuits and sportswear across every category.",
};

type SP = Promise<Record<string, string | string[] | undefined>>;

const VALID_SORTS: ListSort[] = ["newest", "price-asc", "price-desc", "name"];

export default async function ShopPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const sort = (typeof sp.sort === "string" && VALID_SORTS.includes(sp.sort as ListSort) ? sp.sort : "newest") as ListSort;
  const page = typeof sp.page === "string" ? Math.max(1, parseInt(sp.page, 10) || 1) : 1;
  const q = typeof sp.q === "string" ? sp.q : undefined;

  const [categories, listing] = await Promise.all([
    listCategories(),
    listProducts({ sort, page, q, perPage: 12 }),
  ]);

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="mb-8 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Shop All</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {listing.total} {listing.total === 1 ? "product" : "products"}
          {q ? <> matching <span className="font-medium text-foreground">&ldquo;{q}&rdquo;</span></> : null}
        </p>
      </header>

      <div className="grid gap-10 md:grid-cols-[200px_1fr]">
        <CategoryFilter categories={categories} basePath="/shop" />

        <div>
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Page {listing.page} of {listing.pages}
            </p>
            <SortSelect current={sort} />
          </div>

          {listing.items.length === 0 ? (
            <div className="rounded-lg border border-dashed py-16 text-center">
              <p className="text-muted-foreground">No products match your filters.</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {listing.items.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}

          <Pagination page={listing.page} pages={listing.pages} basePath="/shop" searchParams={sp} />
        </div>
      </div>
    </div>
  );
}
