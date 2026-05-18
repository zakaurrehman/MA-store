import "server-only";
import { cookies } from "next/headers";
import { db } from "@/db";
import { carts, cartItems } from "@/db/schema";
import { and, eq, sql } from "drizzle-orm";

const COOKIE = "cart_id";
const COOKIE_MAX_AGE_DAYS = 30;

async function readCartIdCookie(): Promise<string | null> {
  const store = await cookies();
  return store.get(COOKIE)?.value ?? null;
}

async function writeCartIdCookie(id: string) {
  const store = await cookies();
  store.set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE_DAYS * 24 * 60 * 60,
  });
}

export async function clearCartCookie() {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function getCartId(): Promise<string | null> {
  const id = await readCartIdCookie();
  if (!id) return null;
  const [row] = await db.select({ id: carts.id }).from(carts).where(eq(carts.id, id)).limit(1);
  return row?.id ?? null;
}

export async function getOrCreateCartId(): Promise<string> {
  const existing = await getCartId();
  if (existing) return existing;
  const [created] = await db.insert(carts).values({}).returning({ id: carts.id });
  await writeCartIdCookie(created.id);
  return created.id;
}

export async function addItem(variantId: string, quantity: number) {
  if (quantity <= 0) return;
  const cartId = await getOrCreateCartId();

  await db
    .insert(cartItems)
    .values({ cartId, variantId, quantity })
    .onConflictDoUpdate({
      target: [cartItems.cartId, cartItems.variantId],
      set: { quantity: sql`${cartItems.quantity} + ${quantity}` },
    });

  await db.update(carts).set({ updatedAt: new Date() }).where(eq(carts.id, cartId));
}

export async function updateItem(itemId: string, quantity: number) {
  const cartId = await getCartId();
  if (!cartId) return;
  if (quantity <= 0) {
    await db.delete(cartItems).where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cartId)));
  } else {
    await db
      .update(cartItems)
      .set({ quantity })
      .where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cartId)));
  }
  await db.update(carts).set({ updatedAt: new Date() }).where(eq(carts.id, cartId));
}

export async function removeItem(itemId: string) {
  await updateItem(itemId, 0);
}

export async function clearCart() {
  const cartId = await getCartId();
  if (!cartId) return;
  await db.delete(cartItems).where(eq(cartItems.cartId, cartId));
}

export async function getItemCount(): Promise<number> {
  const cartId = await getCartId();
  if (!cartId) return 0;
  const [row] = await db
    .select({ count: sql<number>`cast(coalesce(sum(${cartItems.quantity}), 0) as int)` })
    .from(cartItems)
    .where(eq(cartItems.cartId, cartId));
  return row?.count ?? 0;
}
