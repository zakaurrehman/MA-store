import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { getOrderForAdmin } from "@/db/queries";
import { updateOrderStatusAction } from "@/app/admin/orders/actions";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type Params = Promise<{ id: string }>;

export const metadata: Metadata = { title: "Admin · Order" };

const STATUSES = ["pending", "paid", "fulfilled", "shipped", "delivered", "cancelled", "refunded"];

const inputCls =
  "h-10 rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring";

export default async function AdminOrderDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const order = await getOrderForAdmin(id);
  if (!order) notFound();

  const updateBound = updateOrderStatusAction.bind(null, id);
  const addr = order.shippingAddress as
    | { name?: string; address?: { line1?: string; line2?: string; city?: string; postal_code?: string; country?: string; state?: string } }
    | null;

  return (
    <div>
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-3 w-3" /> Back to orders
      </Link>
      <header className="mb-8 mt-2 flex items-end justify-between border-b pb-6">
        <div>
          <h1 className="font-mono text-3xl font-bold tracking-tight">#{order.id.slice(0, 8)}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {new Date(order.createdAt).toLocaleString("en-US", {
              dateStyle: "long", timeStyle: "short",
            })} · <span className="capitalize">{order.status}</span>
          </p>
        </div>
        <form action={updateBound} className="flex items-center gap-2">
          <label className="text-sm text-muted-foreground">Status</label>
          <select name="status" defaultValue={order.status} className={inputCls}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <Button type="submit" variant="outline">Update</Button>
        </form>
      </header>

      <div className="grid gap-12 lg:grid-cols-[1fr_360px]">
        <section>
          <h2 className="mb-4 text-lg font-semibold">Items</h2>
          <ul className="divide-y rounded-lg border">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-4 p-4">
                <div>
                  <p className="text-sm font-medium">{item.productNameSnapshot}</p>
                  {item.variantLabelSnapshot ? (
                    <p className="mt-1 text-xs text-muted-foreground">{item.variantLabelSnapshot}</p>
                  ) : null}
                  <p className="mt-1 text-xs text-muted-foreground">
                    Qty {item.quantity} × {formatPrice(item.unitPriceCents, order.currency)}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-semibold tabular-nums">
                  {formatPrice(item.unitPriceCents * item.quantity, order.currency)}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <aside className="space-y-6">
          <div className="rounded-lg border p-6">
            <h2 className="text-lg font-semibold">Summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(order.subtotalCents, order.currency)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Shipping</dt>
                <dd className="tabular-nums">
                  {order.shippingCents === 0 ? "Free" : formatPrice(order.shippingCents, order.currency)}
                </dd>
              </div>
              {order.taxCents > 0 ? (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Tax</dt>
                  <dd className="tabular-nums">{formatPrice(order.taxCents, order.currency)}</dd>
                </div>
              ) : null}
              <div className="mt-4 flex justify-between border-t pt-4 text-base font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatPrice(order.totalCents, order.currency)}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border p-6">
            <h2 className="text-lg font-semibold">Customer</h2>
            <p className="mt-3 text-sm">{order.email}</p>
            {order.userId ? (
              <p className="mt-1 text-xs text-muted-foreground">Registered user</p>
            ) : (
              <p className="mt-1 text-xs text-muted-foreground">Guest checkout</p>
            )}
          </div>

          {addr?.address ? (
            <div className="rounded-lg border p-6">
              <h2 className="text-lg font-semibold">Ship to</h2>
              <address className="mt-3 text-sm not-italic text-muted-foreground">
                {addr.name ? <>{addr.name}<br /></> : null}
                {addr.address.line1}<br />
                {addr.address.line2 ? <>{addr.address.line2}<br /></> : null}
                {[addr.address.city, addr.address.state, addr.address.postal_code].filter(Boolean).join(", ")}<br />
                {addr.address.country}
              </address>
            </div>
          ) : null}

          {order.stripeSessionId ? (
            <p className="text-xs text-muted-foreground">
              Stripe session: <code className="rounded bg-muted px-1.5 py-0.5 font-mono">{order.stripeSessionId.slice(0, 24)}…</code>
            </p>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
