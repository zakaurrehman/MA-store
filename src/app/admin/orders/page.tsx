import type { Metadata } from "next";
import Link from "next/link";
import { listAllOrdersAdmin } from "@/db/queries";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin · Orders" };

const STATUSES = ["all", "pending", "paid", "fulfilled", "shipped", "delivered", "cancelled", "refunded"];

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  paid: "bg-emerald-100 text-emerald-800",
  fulfilled: "bg-emerald-100 text-emerald-800",
  shipped: "bg-blue-100 text-blue-800",
  delivered: "bg-blue-100 text-blue-800",
  cancelled: "bg-zinc-200 text-zinc-700",
  refunded: "bg-zinc-200 text-zinc-700",
};

type SP = Promise<{ status?: string }>;

export default async function AdminOrdersPage({ searchParams }: { searchParams: SP }) {
  const { status } = await searchParams;
  const orders = await listAllOrdersAdmin({ status: status && status !== "all" ? status : undefined });

  return (
    <div>
      <header className="mb-8 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
        <p className="mt-2 text-sm text-muted-foreground">{orders.length} orders shown</p>
      </header>

      <nav className="mb-6 flex flex-wrap gap-2">
        {STATUSES.map((s) => {
          const active = (status ?? "all") === s;
          return (
            <Link
              key={s}
              href={s === "all" ? "/admin/orders" : `/admin/orders?status=${s}`}
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                active ? "bg-primary text-primary-foreground" : "border hover:bg-accent"
              }`}
            >
              {s}
            </Link>
          );
        })}
      </nav>

      {orders.length === 0 ? (
        <div className="rounded-lg border border-dashed py-16 text-center">
          <p className="text-muted-foreground">No orders for this filter.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr className="text-left">
                <th className="p-3 font-medium">Order</th>
                <th className="p-3 font-medium">Customer</th>
                <th className="p-3 font-medium">Date</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="p-3">
                    <Link href={`/admin/orders/${o.id}`} className="font-mono text-xs hover:underline">
                      #{o.id.slice(0, 8)}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {o.itemCount} {o.itemCount === 1 ? "item" : "items"}
                    </p>
                  </td>
                  <td className="p-3 text-muted-foreground">{o.email}</td>
                  <td className="p-3 text-muted-foreground">
                    {new Date(o.createdAt).toLocaleDateString("en-US", {
                      year: "numeric", month: "short", day: "numeric",
                    })}
                  </td>
                  <td className="p-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[o.status] ?? "bg-zinc-200 text-zinc-700"}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {formatPrice(o.totalCents, o.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
