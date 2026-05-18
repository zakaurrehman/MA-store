import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { getItemCount } from "@/lib/cart";

export async function CartCounter() {
  const count = await getItemCount();
  return (
    <Link
      href="/cart"
      aria-label={`Cart (${count} item${count === 1 ? "" : "s"})`}
      className="relative inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors hover:bg-accent"
    >
      <ShoppingBag className="h-4 w-4" />
      {count > 0 ? (
        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground">
          {count}
        </span>
      ) : null}
    </Link>
  );
}
