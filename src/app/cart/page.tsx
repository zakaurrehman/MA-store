import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { getCartId } from "@/lib/cart";
import { getCartWithItems } from "@/db/queries";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { CartItemRow } from "@/components/cart/cart-item-row";
import { CheckoutButton } from "@/components/cart/checkout-button";

export const metadata: Metadata = { title: "Cart" };

export default async function CartPage() {
  const cartId = await getCartId();
  const cart = cartId
    ? await getCartWithItems(cartId)
    : { items: [], subtotalCents: 0, totalQuantity: 0, currency: "USD" };

  const shippingCents = cart.subtotalCents >= 10000 || cart.subtotalCents === 0 ? 0 : 999;
  const totalCents = cart.subtotalCents + shippingCents;

  if (cart.items.length === 0) {
    return (
      <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <ShoppingBag className="mb-4 h-12 w-12 text-muted-foreground" />
        <h1 className="text-3xl font-bold tracking-tight">Your cart is empty</h1>
        <p className="mt-2 max-w-sm text-muted-foreground">
          Add a tracksuit or two and they&rsquo;ll show up here.
        </p>
        <Button className="mt-6" asChild>
          <Link href="/shop">Start shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="mb-8 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Your cart</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {cart.totalQuantity} {cart.totalQuantity === 1 ? "item" : "items"}
        </p>
      </header>

      <div className="grid gap-12 lg:grid-cols-[1fr_360px]">
        <ul className="divide-y">
          {cart.items.map((item) => (
            <CartItemRow key={item.itemId} item={item} />
          ))}
        </ul>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-lg border bg-card p-6">
            <h2 className="text-lg font-semibold">Order summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(cart.subtotalCents, cart.currency)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Shipping</dt>
                <dd className="tabular-nums">
                  {shippingCents === 0 ? "Free" : formatPrice(shippingCents, cart.currency)}
                </dd>
              </div>
              <div className="mt-4 flex justify-between border-t pt-4 text-base font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatPrice(totalCents, cart.currency)}</dd>
              </div>
            </dl>

            <CheckoutButton className="mt-6 w-full" />

            <p className="mt-4 text-center text-xs text-muted-foreground">
              Taxes calculated at checkout. Secure payment by Stripe.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
