"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { categories } from "@/db/schema";

async function requireAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (role !== "admin") throw new Error("Forbidden");
}

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export async function createCategoryAction(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Name is required");
  const slug = slugify(String(formData.get("slug") ?? "") || name);
  const position = parseInt(String(formData.get("position") ?? "0"), 10) || 0;
  const imageUrl = String(formData.get("imageUrl") ?? "").trim() || null;

  await db.insert(categories).values({ name, slug, position, imageUrl });
  revalidatePath("/admin/categories");
  revalidatePath("/");
}

export async function updateCategoryAction(id: string, formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Name is required");
  const slug = slugify(String(formData.get("slug") ?? "") || name);
  const position = parseInt(String(formData.get("position") ?? "0"), 10) || 0;
  const imageUrl = String(formData.get("imageUrl") ?? "").trim() || null;

  await db.update(categories).set({ name, slug, position, imageUrl }).where(eq(categories.id, id));
  revalidatePath("/admin/categories");
  revalidatePath(`/c/${slug}`);
  revalidatePath("/");
}

export async function deleteCategoryAction(id: string) {
  await requireAdmin();
  await db.delete(categories).where(eq(categories.id, id));
  revalidatePath("/admin/categories");
}
