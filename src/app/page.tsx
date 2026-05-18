import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";
import { listCategories, getFeaturedProducts } from "@/db/queries";

const categoryImages: Record<string, string> = {
  "men-tracksuits": "/images/products/product-01.jpg",
  "women-tracksuits": "/images/products/product-03.jpg",
  "kids-tracksuits": "/images/products/product-13.jpg",
  "sports": "/images/products/product-04.jpg",
  "daily-wear": "/images/products/product-10.jpg",
};

export default async function HomePage() {
  const [categories, featured] = await Promise.all([listCategories(), getFeaturedProducts(8)]);

  return (
    <>
      {/* Hero */}
      <section className="relative h-[80vh] min-h-[500px] w-full overflow-hidden">
        <Image
          src="/images/products/banner-01.jpg"
          alt="Sportswear collection"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
        <div className="container relative mx-auto flex h-full items-center px-4">
          <div className="max-w-xl text-white">
            <p className="mb-3 text-sm font-medium uppercase tracking-widest text-white/80">New Season</p>
            <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-6xl lg:text-7xl">
              Built for movement.
            </h1>
            <p className="mt-4 max-w-md text-lg text-white/90">
              Tracksuits engineered for sport. Tailored for everyday.
            </p>
            <div className="mt-8 flex gap-3">
              <Button size="lg" asChild>
                <Link href="/shop">Shop Now <ArrowRight /></Link>
              </Button>
              <Button size="lg" variant="outline" className="border-white bg-transparent text-white hover:bg-white hover:text-black" asChild>
                <Link href="/c/men-tracksuits">Men's Collection</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Category grid */}
      <section className="container mx-auto px-4 py-20">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Shop by category</h2>
            <p className="mt-2 text-muted-foreground">Find your fit across our full range.</p>
          </div>
          <Link href="/shop" className="hidden text-sm font-medium text-foreground/70 hover:text-foreground md:inline-flex md:items-center md:gap-1">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/c/${c.slug}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-lg bg-secondary"
            >
              <Image
                src={categoryImages[c.slug] ?? "/images/products/product-01.jpg"}
                alt={c.name}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <h3 className="text-lg font-semibold text-white">{c.name}</h3>
                <p className="mt-1 text-xs text-white/80 group-hover:underline">Shop →</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="container mx-auto px-4 py-20">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">New arrivals</h2>
            <p className="mt-2 text-muted-foreground">The latest drop, straight from the studio.</p>
          </div>
          <Link href="/shop" className="hidden text-sm font-medium text-foreground/70 hover:text-foreground md:inline-flex md:items-center md:gap-1">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* CTA banner */}
      <section className="bg-primary text-primary-foreground">
        <div className="container mx-auto flex flex-col items-center gap-4 px-4 py-16 text-center md:py-20">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Join the team</h2>
          <p className="max-w-md text-primary-foreground/80">
            Get 10% off your first order, early access to new drops, and member-only deals.
          </p>
          <form className="mt-2 flex w-full max-w-md gap-2">
            <input
              type="email"
              placeholder="Email address"
              className="h-11 flex-1 rounded-md border border-primary-foreground/20 bg-transparent px-3 text-sm placeholder:text-primary-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary-foreground/50"
            />
            <Button variant="secondary" size="lg">Sign up</Button>
          </form>
        </div>
      </section>
    </>
  );
}
