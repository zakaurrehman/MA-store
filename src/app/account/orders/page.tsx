import type { Metadata } from "next";
import Link from "next/link";
import { Package } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getOrdersForUser } from "@/db/queries";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Orders" };

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  paid: "bg-emerald-100 text-emerald-800",
  fulfilled: "bg-emerald-100 text-emerald-800",
  shipped: "bg-blue-100 text-blue-800",
  delivered: "bg-blue-100 text-blue-800",
  cancelled: "bg-zinc-200 text-zinc-700",
  refunded: "bg-zinc-200 text-zinc-700",
};

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin?callbackUrl=/account/orders");

  const orders = await getOrdersForUser(session.user.id);

  return (
    <div className="container mx-auto px-4 py-12">
      <nav className="mb-4 text-xs text-muted-foreground">
        <Link href="/account" className="hover:text-foreground">Account</Link>
        <span className="mx-1">/</span>
        <span className="text-foreground">Orders</span>
      </nav>
      <header className="mb-8 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Orders</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {orders.length} {orders.length === 1 ? "order" : "orders"}
        </p>
      </header>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-20 text-center">
          <Package className="mb-4 h-10 w-10 text-muted-foreground" />
          <p className="font-medium">No orders yet</p>
          <p className="mt-1 text-sm text-muted-foreground">When you place an order, it&rsquo;ll appear here.</p>
          <Button className="mt-6" asChild><Link href="/shop">Start shopping</Link></Button>
        </div>
      ) : (
        <ul className="divide-y rounded-lg border">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/account/orders/${o.id}`}
                className="flex items-center justify-between gap-4 p-5 transition-colors hover:bg-accent"
              >
                <div>
                  <p className="font-mono text-xs text-muted-foreground">#{o.id.slice(0, 8)}</p>
                  <p className="mt-1 text-sm">
                    {o.itemCount} {o.itemCount === 1 ? "item" : "items"} ·{" "}
                    {new Date(o.createdAt).toLocaleDateString("en-US", {
                      year: "numeric", month: "short", day: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[o.status] ?? "bg-zinc-200 text-zinc-700"}`}>
                    {o.status}
                  </span>
                  <p className="text-sm font-semibold tabular-nums">{formatPrice(o.totalCents, o.currency)}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
