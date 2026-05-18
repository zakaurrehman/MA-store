import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getStripe } from "@/lib/stripe";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Order confirmed" };

type SP = Promise<{ session_id?: string }>;

export default async function SuccessPage({ searchParams }: { searchParams: SP }) {
  const { session_id } = await searchParams;

  let summary: { email: string | null; total: number; currency: string } | null = null;
  if (session_id && process.env.STRIPE_SECRET_KEY) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(session_id);
      summary = {
        email: session.customer_details?.email ?? null,
        total: session.amount_total ?? 0,
        currency: (session.currency ?? "usd").toUpperCase(),
      };
    } catch {
      // ignore — show a generic confirmation instead
    }
  }

  return (
    <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <CheckCircle2 className="mb-4 h-14 w-14 text-emerald-600" />
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Thank you for your order</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        We&rsquo;ve received your order and a confirmation is on its way
        {summary?.email ? ` to ${summary.email}` : ""}.
      </p>

      {summary ? (
        <dl className="mt-8 inline-grid grid-cols-2 gap-x-8 gap-y-2 rounded-lg border p-6 text-sm">
          <dt className="text-muted-foreground">Total paid</dt>
          <dd className="text-right font-semibold tabular-nums">
            {formatPrice(summary.total, summary.currency)}
          </dd>
        </dl>
      ) : null}

      <div className="mt-8 flex gap-3">
        <Button asChild><Link href="/shop">Continue shopping</Link></Button>
        <Button variant="outline" asChild><Link href="/account/orders">View orders</Link></Button>
      </div>
    </div>
  );
}
