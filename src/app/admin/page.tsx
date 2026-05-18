import type { Metadata } from "next";
import Link from "next/link";
import { Package, Receipt, AlertTriangle, DollarSign } from "lucide-react";
import { getAdminStats, listAllOrdersAdmin } from "@/db/queries";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin · Dashboard" };

export default async function AdminDashboardPage() {
  const [stats, recentOrders] = await Promise.all([
    getAdminStats(),
    listAllOrdersAdmin(),
  ]);

  const cards = [
    {
      title: "Revenue (24h)",
      value: formatPrice(stats.revenueToday, "USD"),
      sub: `${stats.ordersToday} ${stats.ordersToday === 1 ? "order" : "orders"}`,
      icon: DollarSign,
    },
    {
      title: "Revenue (7d)",
      value: formatPrice(stats.revenueWeek, "USD"),
      sub: `${stats.ordersWeek} ${stats.ordersWeek === 1 ? "order" : "orders"}`,
      icon: DollarSign,
    },
    {
      title: "Pending fulfillment",
      value: String(stats.pendingFulfillment),
      sub: "paid + fulfilled",
      icon: Receipt,
    },
    {
      title: "Low stock variants",
      value: String(stats.lowStock),
      sub: "stock < 5",
      icon: AlertTriangle,
      warning: stats.lowStock > 0,
    },
  ];

  return (
    <div>
      <header className="mb-8 flex items-end justify-between border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {stats.activeProducts} active products of {stats.totalProducts} total.
          </p>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.title}
              className={`rounded-lg border p-5 ${"warning" in c && c.warning ? "border-amber-300 bg-amber-50/50" : ""}`}
            >
              <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {c.title}
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-3 text-2xl font-semibold tabular-nums">{c.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{c.sub}</p>
            </div>
          );
        })}
      </div>

      <section className="mt-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Recent orders</h2>
          <Link href="/admin/orders" className="text-sm text-muted-foreground hover:text-foreground">
            View all →
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <div className="rounded-lg border border-dashed py-12 text-center text-sm text-muted-foreground">
            <Package className="mx-auto mb-2 h-6 w-6" />
            No orders yet
          </div>
        ) : (
          <ul className="divide-y rounded-lg border">
            {recentOrders.slice(0, 10).map((o) => (
              <li key={o.id}>
                <Link
                  href={`/admin/orders/${o.id}`}
                  className="flex items-center justify-between gap-4 p-4 transition-colors hover:bg-accent"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-muted-foreground">#{o.id.slice(0, 8)}</p>
                    <p className="mt-1 truncate text-sm">{o.email}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium capitalize">
                      {o.status}
                    </span>
                    <p className="text-sm font-semibold tabular-nums">
                      {formatPrice(o.totalCents, o.currency)}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
