import type { Metadata } from "next";
import { listProducts, type ListSort } from "@/db/queries";
import { ProductCard } from "@/components/product-card";
import { SortSelect } from "@/components/catalog/sort-select";
import { Pagination } from "@/components/catalog/pagination";
import { SearchInput } from "@/components/catalog/search-input";

export const metadata: Metadata = { title: "Search" };

type SP = Promise<Record<string, string | string[] | undefined>>;

const VALID_SORTS: ListSort[] = ["newest", "price-asc", "price-desc", "name"];

export default async function SearchPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const sort = (typeof sp.sort === "string" && VALID_SORTS.includes(sp.sort as ListSort) ? sp.sort : "newest") as ListSort;
  const page = typeof sp.page === "string" ? Math.max(1, parseInt(sp.page, 10) || 1) : 1;

  const listing = q ? await listProducts({ q, sort, page, perPage: 12 }) : null;

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="mb-8 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Search</h1>
        <div className="mt-6 max-w-xl">
          <SearchInput defaultValue={q} />
        </div>
        {q && listing ? (
          <p className="mt-3 text-sm text-muted-foreground">
            {listing.total} {listing.total === 1 ? "result" : "results"} for &ldquo;<span className="text-foreground">{q}</span>&rdquo;
          </p>
        ) : null}
      </header>

      {!q ? (
        <p className="text-muted-foreground">Start typing above to search the catalog.</p>
      ) : listing && listing.items.length > 0 ? (
        <>
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Page {listing.page} of {listing.pages}</p>
            <SortSelect current={sort} />
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {listing.items.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
          <Pagination page={listing.page} pages={listing.pages} basePath="/search" searchParams={sp} />
        </>
      ) : (
        <div className="rounded-lg border border-dashed py-16 text-center">
          <p className="text-muted-foreground">No products found for &ldquo;{q}&rdquo;.</p>
        </div>
      )}
    </div>
  );
}
