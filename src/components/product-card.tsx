import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";

export type ProductCardData = {
  slug: string;
  name: string;
  basePriceCents: number;
  currency: string;
  imageUrl: string | null;
  categoryName?: string | null;
  colors?: string[];
};

export function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <Link href={`/shop/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-secondary">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
            No image
          </div>
        )}
      </div>
      <div className="mt-3 space-y-1">
        {product.categoryName ? (
          <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {product.categoryName}
          </p>
        ) : null}
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-medium leading-snug">{product.name}</h3>
          <p className="shrink-0 text-sm font-semibold tabular-nums">
            {formatPrice(product.basePriceCents, product.currency)}
          </p>
        </div>
        {product.colors && product.colors.length > 0 ? (
          <p className="text-xs text-muted-foreground">
            {product.colors.length} {product.colors.length === 1 ? "color" : "colors"}
          </p>
        ) : null}
      </div>
    </Link>
  );
}
