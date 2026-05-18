import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Truck, RotateCcw, Shield } from "lucide-react";
import { getProductBySlug, getRelatedProducts } from "@/db/queries";
import { db } from "@/db";
import { products } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ProductGallery } from "@/components/catalog/product-gallery";
import { VariantSelector } from "@/components/catalog/variant-selector";
import { ProductCard } from "@/components/product-card";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Not found" };
  return {
    title: product.name,
    description: product.description ?? undefined,
    openGraph: {
      title: product.name,
      description: product.description ?? undefined,
      images: product.images[0]?.url ? [product.images[0].url] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [categoryRow] = product.categorySlug
    ? await db.select({ id: products.categoryId }).from(products).where(eq(products.id, product.id)).limit(1)
    : [{ id: null }];
  const related = await getRelatedProducts(product.id, categoryRow?.id ?? null, 4);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumbs */}
      <nav className="mb-6 flex items-center gap-1.5 text-xs text-muted-foreground" aria-label="Breadcrumbs">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/shop" className="hover:text-foreground">Shop</Link>
        {product.categorySlug && product.categoryName ? (
          <>
            <ChevronRight className="h-3 w-3" />
            <Link href={`/c/${product.categorySlug}`} className="hover:text-foreground">
              {product.categoryName}
            </Link>
          </>
        ) : null}
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-2">
        <ProductGallery images={product.images} productName={product.name} />

        <div className="lg:sticky lg:top-28 lg:self-start">
          {product.brand ? (
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {product.brand}
            </p>
          ) : null}
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{product.name}</h1>

          {product.description ? (
            <p className="mt-4 text-muted-foreground">{product.description}</p>
          ) : null}

          <div className="mt-8">
            <VariantSelector
              variants={product.variants}
              colors={product.colors}
              sizes={product.sizes}
              basePriceCents={product.basePriceCents}
              currency={product.currency}
            />
          </div>

          <ul className="mt-10 space-y-3 border-t pt-6 text-sm">
            <li className="flex items-center gap-3 text-muted-foreground">
              <Truck className="h-4 w-4" />
              Free shipping over $100
            </li>
            <li className="flex items-center gap-3 text-muted-foreground">
              <RotateCcw className="h-4 w-4" />
              30-day returns
            </li>
            <li className="flex items-center gap-3 text-muted-foreground">
              <Shield className="h-4 w-4" />
              Secure checkout
            </li>
          </ul>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-24">
          <h2 className="mb-8 text-2xl font-bold tracking-tight">You might also like</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      ) : null}
    </div>
  );
}
