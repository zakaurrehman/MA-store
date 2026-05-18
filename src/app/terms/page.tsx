import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <article className="container mx-auto max-w-3xl px-4 py-16 prose prose-zinc">
      <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Terms of Service</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>

      <h2 className="mt-12 text-2xl font-semibold">Orders</h2>
      <p className="mt-3 text-foreground/80">
        Placing an order is an offer to buy. We confirm the order once payment is processed. We reserve
        the right to refuse or cancel any order, including for stock or pricing errors.
      </p>

      <h2 className="mt-8 text-2xl font-semibold">Returns</h2>
      <p className="mt-3 text-foreground/80">
        Most items can be returned within 30 days of delivery, unworn, with tags. Final-sale items are
        marked at checkout. Refunds are issued to the original payment method within 5–10 business days
        of receiving the return.
      </p>

      <h2 className="mt-8 text-2xl font-semibold">Shipping</h2>
      <p className="mt-3 text-foreground/80">
        Estimated delivery times are not guaranteed. Customs duties and import taxes are the
        responsibility of the recipient on international orders.
      </p>

      <h2 className="mt-8 text-2xl font-semibold">Liability</h2>
      <p className="mt-3 text-foreground/80">
        To the maximum extent permitted by law, our liability is limited to the value of the order.
      </p>

      <h2 className="mt-8 text-2xl font-semibold">Governing law</h2>
      <p className="mt-3 text-foreground/80">
        These terms are governed by the laws of the jurisdiction in which our business is registered.
      </p>

      <p className="mt-12 text-sm text-muted-foreground">
        This is a placeholder. Before going live, have a lawyer review and adapt these terms.
      </p>
    </article>
  );
}
