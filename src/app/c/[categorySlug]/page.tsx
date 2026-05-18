import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategoryBySlug, listCategories, listProducts, type ListSort } from "@/db/queries";
import { ProductCard } from "@/components/product-card";
import { CategoryFilter } from "@/components/catalog/category-filter";
import { SortSelect } from "@/components/catalog/sort-select";
import { Pagination } from "@/components/catalog/pagination";

type Params = Promise<{ categorySlug: string }>;
type SP = Promise<Record<string, string | string[] | undefined>>;

const VALID_SORTS: ListSort[] = ["newest", "price-asc", "price-desc", "name"];

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { categorySlug } = await params;
  const cat = await getCategoryBySlug(categorySlug);
  if (!cat) return { title: "Not found" };
  return { title: cat.name, description: `Shop ${cat.name.toLowerCase()}.` };
}

export default async function CategoryPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const { categorySlug } = await params;
  const sp = await searchParams;
  const cat = await getCategoryBySlug(categorySlug);
  if (!cat) notFound();

  const sort = (typeof sp.sort === "string" && VALID_SORTS.includes(sp.sort as ListSort) ? sp.sort : "newest") as ListSort;
  const page = typeof sp.page === "string" ? Math.max(1, parseInt(sp.page, 10) || 1) : 1;

  const [categories, listing] = await Promise.all([
    listCategories(),
    listProducts({ categorySlug, sort, page, perPage: 12 }),
  ]);

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="mb-8 border-b pb-6">
        <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">Collection</p>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{cat.name}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {listing.total} {listing.total === 1 ? "product" : "products"}
        </p>
      </header>

      <div className="grid gap-10 md:grid-cols-[200px_1fr]">
        <CategoryFilter categories={categories} activeSlug={cat.slug} />

        <div>
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Page {listing.page} of {listing.pages}</p>
            <SortSelect current={sort} />
          </div>

          {listing.items.length === 0 ? (
            <div className="rounded-lg border border-dashed py-16 text-center">
              <p className="text-muted-foreground">Nothing here yet — check back soon.</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {listing.items.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}

          <Pagination page={listing.page} pages={listing.pages} basePath={`/c/${cat.slug}`} searchParams={sp} />
        </div>
      </div>
    </div>
  );
}
