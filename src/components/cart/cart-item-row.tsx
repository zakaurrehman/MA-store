"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/utils";
import { updateCartItemAction, removeCartItemAction } from "@/app/cart/actions";
import type { CartLine } from "@/db/queries";

export function CartItemRow({ item }: { item: CartLine }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function update(qty: number) {
    startTransition(async () => {
      await updateCartItemAction(item.itemId, qty);
      router.refresh();
    });
  }

  function remove() {
    startTransition(async () => {
      await removeCartItemAction(item.itemId);
      router.refresh();
    });
  }

  return (
    <li className="flex gap-4 py-6">
      <Link
        href={`/shop/${item.productSlug}`}
        className="relative aspect-square h-24 w-24 shrink-0 overflow-hidden rounded-md bg-secondary"
      >
        {item.imageUrl ? (
          <Image src={item.imageUrl} alt={item.productName} fill className="object-cover" sizes="96px" />
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link href={`/shop/${item.productSlug}`} className="text-sm font-medium hover:underline">
              {item.productName}
            </Link>
            <p className="mt-1 text-xs text-muted-foreground">
              {[item.color, item.size].filter(Boolean).join(" · ")}
            </p>
          </div>
          <p className="shrink-0 text-sm font-semibold tabular-nums">
            {formatPrice(item.subtotalCents, item.currency)}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between pt-4">
          <div className="inline-flex h-9 items-center rounded-md border">
            <button
              type="button"
              onClick={() => update(item.quantity - 1)}
              disabled={isPending || item.quantity <= 1}
              className="flex h-full w-8 items-center justify-center disabled:opacity-30"
              aria-label="Decrease quantity"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-8 text-center text-sm tabular-nums">{item.quantity}</span>
            <button
              type="button"
              onClick={() => update(item.quantity + 1)}
              disabled={isPending || item.quantity >= item.stock}
              className="flex h-full w-8 items-center justify-center disabled:opacity-30"
              aria-label="Increase quantity"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={remove}
            disabled={isPending}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" /> Remove
          </button>
        </div>
      </div>
    </li>
  );
}
