import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <article className="container mx-auto max-w-3xl px-4 py-16 prose prose-zinc">
      <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>

      <h2 className="mt-12 text-2xl font-semibold">What we collect</h2>
      <p className="mt-3 text-foreground/80">
        We collect the information you provide when placing an order (name, email, shipping address) and
        basic account information if you create an account. Payment information is processed by Stripe and
        never stored on our servers.
      </p>

      <h2 className="mt-8 text-2xl font-semibold">How we use it</h2>
      <ul className="mt-3 list-disc space-y-2 pl-6 text-foreground/80">
        <li>To fulfil and ship your orders</li>
        <li>To send order confirmations and shipping updates</li>
        <li>To respond to your customer service requests</li>
        <li>To improve our products and website (aggregate, non-identifiable analytics only)</li>
      </ul>

      <h2 className="mt-8 text-2xl font-semibold">Cookies</h2>
      <p className="mt-3 text-foreground/80">
        We use a small set of essential cookies — a cart cookie to remember your basket between visits, and
        a session cookie if you sign in. We don&rsquo;t use advertising or tracking cookies.
      </p>

      <h2 className="mt-8 text-2xl font-semibold">Third parties</h2>
      <p className="mt-3 text-foreground/80">
        We share data only with the providers needed to operate the store: Stripe (payments), Resend
        (transactional email), Neon (database hosting), and Vercel (web hosting). Each has its own privacy
        policy.
      </p>

      <h2 className="mt-8 text-2xl font-semibold">Your rights</h2>
      <p className="mt-3 text-foreground/80">
        You can request a copy of your data, ask us to correct it, or ask us to delete it at any time.
        Email <a href="mailto:privacy@sportsstore.com" className="underline">privacy@sportsstore.com</a>.
      </p>

      <p className="mt-12 text-sm text-muted-foreground">
        This is a placeholder. Before going live, have a lawyer in your jurisdiction review and adapt
        this policy.
      </p>
    </article>
  );
}
