"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn, formatPrice } from "@/lib/utils";
import { ShoppingBag, Check } from "lucide-react";
import { addToCartAction } from "@/app/cart/actions";

type Variant = {
  id: string;
  sku: string;
  size: string | null;
  color: string | null;
  priceCents: number;
  stock: number;
};

export function VariantSelector({
  variants,
  colors,
  sizes,
  basePriceCents,
  currency,
}: {
  variants: Variant[];
  colors: string[];
  sizes: string[];
  basePriceCents: number;
  currency: string;
}) {
  const router = useRouter();
  const [color, setColor] = useState<string | null>(colors[0] ?? null);
  const [size, setSize] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [justAdded, setJustAdded] = useState(false);

  const matched = useMemo(
    () => variants.find((v) => v.color === color && v.size === size) ?? null,
    [variants, color, size],
  );

  const inStockSizesForColor = useMemo(() => {
    const set = new Set<string>();
    for (const v of variants) {
      if (v.color === color && v.stock > 0 && v.size) set.add(v.size);
    }
    return set;
  }, [variants, color]);

  const price = matched?.priceCents ?? basePriceCents;
  const canAdd = !!matched && matched.stock > 0 && !isPending;

  function onAddToCart() {
    if (!matched) return;
    startTransition(async () => {
      await addToCartAction(matched.id, 1);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <p className="text-2xl font-semibold tabular-nums">{formatPrice(price, currency)}</p>

      {colors.length > 0 ? (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium">Color</p>
            <p className="text-xs text-muted-foreground">{color}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setColor(c);
                  setSize(null);
                }}
                className={cn(
                  "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
                  c === color ? "border-foreground bg-foreground text-background" : "hover:bg-accent",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {sizes.length > 0 ? (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium">Size</p>
            <button type="button" className="text-xs text-muted-foreground hover:underline">Size guide</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => {
              const available = inStockSizesForColor.has(s);
              return (
                <button
                  key={s}
                  type="button"
                  disabled={!available}
                  onClick={() => setSize(s)}
                  className={cn(
                    "min-w-12 rounded-md border px-3 py-2 text-sm font-medium transition-colors",
                    s === size ? "border-foreground bg-foreground text-background" : "hover:bg-accent",
                    !available && "cursor-not-allowed text-muted-foreground line-through opacity-50",
                  )}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <Button size="lg" className="w-full" disabled={!canAdd} onClick={onAddToCart}>
        {justAdded ? <Check /> : <ShoppingBag />}
        {isPending
          ? "Adding..."
          : justAdded
            ? "Added to cart"
            : canAdd
              ? "Add to cart"
              : size
                ? "Out of stock"
                : "Select a size"}
      </Button>

      {matched && matched.stock > 0 && matched.stock < 5 ? (
        <p className="text-xs text-destructive">Only {matched.stock} left in stock</p>
      ) : null}
    </div>
  );
}
