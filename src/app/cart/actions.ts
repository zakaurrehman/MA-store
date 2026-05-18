"use server";

import { revalidatePath } from "next/cache";
import { addItem, updateItem, removeItem, getCartId } from "@/lib/cart";
import { getCartWithItems } from "@/db/queries";
import { getStripe, getSiteUrl } from "@/lib/stripe";

export async function addToCartAction(variantId: string, quantity = 1) {
  await addItem(variantId, quantity);
  revalidatePath("/cart");
  revalidatePath("/", "layout"); // refresh header counter
  return { ok: true };
}

export async function updateCartItemAction(itemId: string, quantity: number) {
  await updateItem(itemId, quantity);
  revalidatePath("/cart");
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function removeCartItemAction(itemId: string) {
  await removeItem(itemId);
  revalidatePath("/cart");
  revalidatePath("/", "layout");
  return { ok: true };
}

type CheckoutResult = { ok: true; url: string } | { ok: false; error: string };

export async function createCheckoutSessionAction(): Promise<CheckoutResult> {
  const cartId = await getCartId();
  if (!cartId) return { ok: false, error: "Cart is empty." };

  const cart = await getCartWithItems(cartId);
  if (cart.items.length === 0) return { ok: false, error: "Cart is empty." };

  if (!process.env.STRIPE_SECRET_KEY) {
    return {
      ok: false,
      error:
        "Stripe is not configured yet. Add STRIPE_SECRET_KEY to .env.local (test keys: https://dashboard.stripe.com/test/apikeys).",
    };
  }

  const stripe = getStripe();
  const site = getSiteUrl();

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: cart.items.map((i) => ({
      price_data: {
        currency: i.currency.toLowerCase(),
        unit_amount: i.unitPriceCents,
        product_data: {
          name: i.productName,
          description: [i.color, i.size].filter(Boolean).join(" / ") || undefined,
          images: i.imageUrl ? [`${site}${i.imageUrl}`] : undefined,
          metadata: { variantId: i.variantId },
        },
      },
      quantity: i.quantity,
    })),
    shipping_address_collection: { allowed_countries: ["US", "CA", "GB", "AU", "DE", "FR", "PK", "AE"] },
    success_url: `${site}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${site}/checkout/cancel`,
    metadata: { cartId },
  });

  if (!session.url) return { ok: false, error: "Stripe did not return a checkout URL." };
  return { ok: true, url: session.url };
}
