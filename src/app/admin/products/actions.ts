"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { products, productVariants, productImages } from "@/db/schema";

async function requireAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (role !== "admin") throw new Error("Forbidden");
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function createProductAction(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Name is required");
  const slug = slugify(String(formData.get("slug") ?? name));
  const description = String(formData.get("description") ?? "").trim() || null;
  const basePriceCents = Math.round(parseFloat(String(formData.get("basePrice") ?? "0")) * 100);
  const categoryId = String(formData.get("categoryId") ?? "") || null;
  const brand = String(formData.get("brand") ?? "").trim() || null;
  const isActive = formData.get("isActive") === "on";

  const [created] = await db
    .insert(products)
    .values({ name, slug, description, basePriceCents, categoryId, brand, isActive })
    .returning({ id: products.id });

  revalidatePath("/admin/products");
  redirect(`/admin/products/${created.id}`);
}

export async function updateProductAction(id: string, formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Name is required");
  const slug = slugify(String(formData.get("slug") ?? name));
  const description = String(formData.get("description") ?? "").trim() || null;
  const basePriceCents = Math.round(parseFloat(String(formData.get("basePrice") ?? "0")) * 100);
  const categoryId = String(formData.get("categoryId") ?? "") || null;
  const brand = String(formData.get("brand") ?? "").trim() || null;
  const isActive = formData.get("isActive") === "on";

  await db
    .update(products)
    .set({ name, slug, description, basePriceCents, categoryId, brand, isActive, updatedAt: new Date() })
    .where(eq(products.id, id));

  revalidatePath(`/admin/products/${id}`);
  revalidatePath("/admin/products");
  revalidatePath(`/shop/${slug}`);
  revalidatePath("/shop");
}

export async function toggleProductActiveAction(id: string, isActive: boolean) {
  await requireAdmin();
  await db.update(products).set({ isActive, updatedAt: new Date() }).where(eq(products.id, id));
  revalidatePath(`/admin/products`);
  revalidatePath(`/admin/products/${id}`);
  revalidatePath("/shop");
}

export async function addVariantAction(productId: string, formData: FormData) {
  await requireAdmin();
  const size = String(formData.get("size") ?? "").trim() || null;
  const color = String(formData.get("color") ?? "").trim() || null;
  const sku = String(formData.get("sku") ?? "").trim();
  const stock = parseInt(String(formData.get("stock") ?? "0"), 10) || 0;
  if (!sku) throw new Error("SKU is required");

  await db.insert(productVariants).values({ productId, sku, size, color, stock });
  revalidatePath(`/admin/products/${productId}`);
}

export async function updateVariantStockAction(productId: string, variantId: string, stock: number) {
  await requireAdmin();
  await db.update(productVariants).set({ stock }).where(eq(productVariants.id, variantId));
  revalidatePath(`/admin/products/${productId}`);
}

export async function removeVariantAction(productId: string, variantId: string) {
  await requireAdmin();
  await db.delete(productVariants).where(eq(productVariants.id, variantId));
  revalidatePath(`/admin/products/${productId}`);
}

export async function addImageAction(productId: string, formData: FormData) {
  await requireAdmin();
  const url = String(formData.get("url") ?? "").trim();
  const alt = String(formData.get("alt") ?? "").trim() || null;
  if (!url) throw new Error("Image URL is required");

  const [maxPos] = await db
    .select({ max: productImages.position })
    .from(productImages)
    .where(eq(productImages.productId, productId))
    .orderBy(productImages.position);

  await db.insert(productImages).values({
    productId,
    url,
    alt,
    position: maxPos ? (maxPos.max ?? 0) + 1 : 0,
  });
  revalidatePath(`/admin/products/${productId}`);
}

export async function removeImageAction(productId: string, imageId: string) {
  await requireAdmin();
  await db.delete(productImages).where(eq(productImages.id, imageId));
  revalidatePath(`/admin/products/${productId}`);
}
