import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { db } from "@/db";
import { cartItems, carts, orderItems, orders, productVariants } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { sendOrderConfirmationEmail } from "@/lib/email";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!process.env.STRIPE_WEBHOOK_SECRET || !process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json(
      { error: "Stripe webhook not configured" },
      { status: 503 },
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  const stripe = getStripe();
  const payload = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("[webhook] signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      await handleCheckoutCompleted(event.data.object);
      break;
    default:
      // ignore other events for now
      break;
  }

  return NextResponse.json({ received: true });
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const cartId = session.metadata?.cartId;
  if (!cartId) {
    console.warn("[webhook] checkout session has no cartId metadata; skipping");
    return;
  }

  const stripe = getStripe();

  // Idempotency: if an order with this session id already exists, do nothing.
  const [existing] = await db
    .select({ id: orders.id })
    .from(orders)
    .where(eq(orders.stripeSessionId, session.id))
    .limit(1);
  if (existing) return;

  // If the cart belongs to a signed-in user, attach the order to them.
  const [cartRow] = await db
    .select({ userId: carts.userId })
    .from(carts)
    .where(eq(carts.id, cartId))
    .limit(1);
  const userId = cartRow?.userId ?? null;

  // Pull line items so we can persist them with snapshots.
  const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
    limit: 100,
    expand: ["data.price.product"],
  });

  const email = session.customer_details?.email ?? "unknown@example.com";
  const currency = (session.currency ?? "usd").toUpperCase();
  const subtotal = session.amount_subtotal ?? 0;
  const shipping = session.shipping_cost?.amount_total ?? 0;
  const tax = session.total_details?.amount_tax ?? 0;
  const total = session.amount_total ?? subtotal + shipping + tax;

  await db.transaction(async (tx) => {
    const [order] = await tx
      .insert(orders)
      .values({
        userId,
        email,
        status: "paid",
        stripeSessionId: session.id,
        stripePaymentIntentId:
          typeof session.payment_intent === "string" ? session.payment_intent : null,
        subtotalCents: subtotal,
        shippingCents: shipping,
        taxCents: tax,
        totalCents: total,
        currency,
        shippingAddress: session.shipping_details
          ? {
              name: session.shipping_details.name,
              address: session.shipping_details.address,
            }
          : null,
      })
      .returning();

    const itemsForEmail: {
      name: string;
      variantLabel: string | null;
      quantity: number;
      unitPriceCents: number;
    }[] = [];

    for (const li of lineItems.data) {
      const product = li.price?.product;
      const isLiveProduct =
        typeof product === "object" && product !== null && !("deleted" in product && product.deleted);
      const liveProduct = isLiveProduct ? (product as Stripe.Product) : null;
      const variantId = liveProduct?.metadata?.variantId as string | undefined;
      const productName = liveProduct?.name ?? li.description ?? "Item";
      const variantLabel = liveProduct?.description ?? null;
      const unitPrice = li.price?.unit_amount ?? 0;
      const qty = li.quantity ?? 0;

      await tx.insert(orderItems).values({
        orderId: order.id,
        variantId: variantId ?? null,
        productNameSnapshot: productName,
        variantLabelSnapshot: variantLabel,
        unitPriceCents: unitPrice,
        quantity: qty,
      });

      if (variantId) {
        await tx
          .update(productVariants)
          .set({ stock: sql`greatest(0, ${productVariants.stock} - ${qty})` })
          .where(eq(productVariants.id, variantId));
      }

      itemsForEmail.push({
        name: productName,
        variantLabel,
        quantity: qty,
        unitPriceCents: unitPrice,
      });
    }

    await tx.delete(cartItems).where(eq(cartItems.cartId, cartId));
    await tx.delete(carts).where(eq(carts.id, cartId));

    // Fire-and-forget email (don't block the webhook ack on it)
    void sendOrderConfirmationEmail({
      to: email,
      orderId: order.id,
      items: itemsForEmail,
      subtotalCents: subtotal,
      shippingCents: shipping,
      totalCents: total,
      currency,
    });
  });
}
