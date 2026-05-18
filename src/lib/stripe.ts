import "server-only";
import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      throw new Error("STRIPE_SECRET_KEY is not set. Add it to .env.local");
    }
    _stripe = new Stripe(key, {
      // Pin to a known recent API version so behavior is deterministic.
      apiVersion: "2025-10-29.clover" as Stripe.LatestApiVersion,
      typescript: true,
    });
  }
  return _stripe;
}

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}
