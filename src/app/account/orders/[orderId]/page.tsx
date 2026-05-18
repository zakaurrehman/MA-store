import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { getOrderForUser } from "@/db/queries";
import { formatPrice } from "@/lib/utils";

type Params = Promise<{ orderId: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { orderId } = await params;
  return { title: `Order #${orderId.slice(0, 8)}` };
}

export default async function OrderDetailPage({ params }: { params: Params }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");

  const { orderId } = await params;
  const order = await getOrderForUser(orderId, session.user.id);
  if (!order) notFound();

  const addr = order.shippingAddress as
    | { name?: string; address?: { line1?: string; line2?: string; city?: string; postal_code?: string; country?: string; state?: string } }
    | null;

  return (
    <div className="container mx-auto px-4 py-12">
      <nav className="mb-4 text-xs text-muted-foreground">
        <Link href="/account" className="hover:text-foreground">Account</Link>
        <span className="mx-1">/</span>
        <Link href="/account/orders" className="hover:text-foreground">Orders</Link>
        <span className="mx-1">/</span>
        <span className="text-foreground font-mono">#{order.id.slice(0, 8)}</span>
      </nav>

      <header className="mb-8 flex items-end justify-between border-b pb-6">
        <div>
          <h1 className="font-mono text-3xl font-bold tracking-tight md:text-4xl">#{order.id.slice(0, 8)}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Placed{" "}
            {new Date(order.createdAt).toLocaleDateString("en-US", {
              year: "numeric", month: "long", day: "numeric",
            })}
          </p>
        </div>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
          {order.status}
        </span>
      </header>

      <div className="grid gap-12 lg:grid-cols-[1fr_360px]">
        <ul className="divide-y rounded-lg border">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-4 p-5">
              <div>
                <p className="font-medium">{item.productNameSnapshot}</p>
                {item.variantLabelSnapshot ? (
                  <p className="mt-1 text-xs text-muted-foreground">{item.variantLabelSnapshot}</p>
                ) : null}
                <p className="mt-1 text-xs text-muted-foreground">Qty {item.quantity}</p>
              </div>
              <p className="shrink-0 text-sm font-semibold tabular-nums">
                {formatPrice(item.unitPriceCents * item.quantity, order.currency)}
              </p>
            </li>
          ))}
        </ul>

        <aside>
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

          {addr?.address ? (
            <div className="mt-6 rounded-lg border p-6">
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
        </aside>
      </div>
    </div>
  );
}
