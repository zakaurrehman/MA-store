import { db } from "./index";
import {
  cartItems,
  categories,
  orders,
  orderItems,
  products,
  productImages,
  productVariants,
} from "./schema";
import { and, asc, desc, eq, ilike, inArray, sql } from "drizzle-orm";

export type ListSort = "newest" | "price-asc" | "price-desc" | "name";

const sortClause = (sort: ListSort) => {
  switch (sort) {
    case "price-asc":
      return asc(products.basePriceCents);
    case "price-desc":
      return desc(products.basePriceCents);
    case "name":
      return asc(products.name);
    case "newest":
    default:
      return desc(products.createdAt);
  }
};

export type ProductListItem = {
  id: string;
  slug: string;
  name: string;
  basePriceCents: number;
  currency: string;
  brand: string | null;
  imageUrl: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  colors: string[];
};

async function attachColors(rows: Omit<ProductListItem, "colors">[]): Promise<ProductListItem[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const colorRows = await db
    .select({ productId: productVariants.productId, color: productVariants.color })
    .from(productVariants)
    .where(inArray(productVariants.productId, ids));

  const byProduct = new Map<string, Set<string>>();
  for (const c of colorRows) {
    if (!c.color) continue;
    if (!byProduct.has(c.productId)) byProduct.set(c.productId, new Set());
    byProduct.get(c.productId)!.add(c.color);
  }
  return rows.map((r) => ({ ...r, colors: Array.from(byProduct.get(r.id) ?? []) }));
}

export async function listCategories() {
  return db.select().from(categories).orderBy(asc(categories.position));
}

export async function getCategoryBySlug(slug: string) {
  const [c] = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  return c ?? null;
}

type ListParams = {
  categorySlug?: string;
  q?: string;
  sort?: ListSort;
  page?: number;
  perPage?: number;
};

export async function listProducts(params: ListParams = {}) {
  const sort = params.sort ?? "newest";
  const page = Math.max(1, params.page ?? 1);
  const perPage = Math.min(48, Math.max(1, params.perPage ?? 12));

  const whereParts = [eq(products.isActive, true)];
  if (params.categorySlug) {
    const cat = await getCategoryBySlug(params.categorySlug);
    if (!cat) return { items: [], total: 0, page, perPage, pages: 0, category: null };
    whereParts.push(eq(products.categoryId, cat.id));
  }
  if (params.q && params.q.trim().length > 0) {
    whereParts.push(ilike(products.name, `%${params.q.trim()}%`));
  }
  const where = and(...whereParts);

  const firstImageSub = db
    .select({
      productId: productImages.productId,
      url: sql<string>`min(${productImages.url})`.as("url"),
    })
    .from(productImages)
    .groupBy(productImages.productId)
    .as("first_image");

  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      basePriceCents: products.basePriceCents,
      currency: products.currency,
      brand: products.brand,
      imageUrl: firstImageSub.url,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(firstImageSub, eq(firstImageSub.productId, products.id))
    .where(where)
    .orderBy(sortClause(sort))
    .limit(perPage)
    .offset((page - 1) * perPage);

  const [{ count }] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(products)
    .where(where);

  const items = await attachColors(rows);
  return {
    items,
    total: count,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(count / perPage)),
    category: params.categorySlug ? await getCategoryBySlug(params.categorySlug) : null,
  };
}

export async function getFeaturedProducts(limit = 8) {
  const { items } = await listProducts({ sort: "newest", perPage: limit });
  return items;
}

export type ProductDetail = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  basePriceCents: number;
  currency: string;
  brand: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  images: { url: string; alt: string | null }[];
  variants: {
    id: string;
    sku: string;
    size: string | null;
    color: string | null;
    priceCents: number;
    stock: number;
  }[];
  colors: string[];
  sizes: string[];
};

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const [base] = await db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      description: products.description,
      basePriceCents: products.basePriceCents,
      currency: products.currency,
      brand: products.brand,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.slug, slug), eq(products.isActive, true)))
    .limit(1);

  if (!base) return null;

  const imageRows = await db
    .select({ url: productImages.url, alt: productImages.alt, position: productImages.position })
    .from(productImages)
    .where(eq(productImages.productId, base.id))
    .orderBy(asc(productImages.position));

  const variantRows = await db
    .select({
      id: productVariants.id,
      sku: productVariants.sku,
      size: productVariants.size,
      color: productVariants.color,
      priceOverrideCents: productVariants.priceOverrideCents,
      stock: productVariants.stock,
    })
    .from(productVariants)
    .where(eq(productVariants.productId, base.id));

  const variants = variantRows.map((v) => ({
    id: v.id,
    sku: v.sku,
    size: v.size,
    color: v.color,
    priceCents: v.priceOverrideCents ?? base.basePriceCents,
    stock: v.stock,
  }));

  const colors = Array.from(new Set(variants.map((v) => v.color).filter((c): c is string => Boolean(c))));
  const sizes = Array.from(new Set(variants.map((v) => v.size).filter((s): s is string => Boolean(s))));

  return {
    ...base,
    images: imageRows.map((i) => ({ url: i.url, alt: i.alt })),
    variants,
    colors,
    sizes,
  };
}

export type CartLine = {
  itemId: string;
  variantId: string;
  productSlug: string;
  productName: string;
  imageUrl: string | null;
  size: string | null;
  color: string | null;
  unitPriceCents: number;
  currency: string;
  quantity: number;
  stock: number;
  subtotalCents: number;
};

export async function getCartWithItems(cartId: string): Promise<{
  items: CartLine[];
  subtotalCents: number;
  currency: string;
  totalQuantity: number;
}> {
  const firstImageSub = db
    .select({
      productId: productImages.productId,
      url: sql<string>`min(${productImages.url})`.as("url"),
    })
    .from(productImages)
    .groupBy(productImages.productId)
    .as("first_image");

  const rows = await db
    .select({
      itemId: cartItems.id,
      variantId: cartItems.variantId,
      quantity: cartItems.quantity,
      stock: productVariants.stock,
      size: productVariants.size,
      color: productVariants.color,
      priceOverrideCents: productVariants.priceOverrideCents,
      basePriceCents: products.basePriceCents,
      currency: products.currency,
      productSlug: products.slug,
      productName: products.name,
      imageUrl: firstImageSub.url,
    })
    .from(cartItems)
    .innerJoin(productVariants, eq(cartItems.variantId, productVariants.id))
    .innerJoin(products, eq(productVariants.productId, products.id))
    .leftJoin(firstImageSub, eq(firstImageSub.productId, products.id))
    .where(eq(cartItems.cartId, cartId));

  const items: CartLine[] = rows.map((r) => {
    const unit = r.priceOverrideCents ?? r.basePriceCents;
    return {
      itemId: r.itemId,
      variantId: r.variantId,
      productSlug: r.productSlug,
      productName: r.productName,
      imageUrl: r.imageUrl,
      size: r.size,
      color: r.color,
      unitPriceCents: unit,
      currency: r.currency,
      quantity: r.quantity,
      stock: r.stock,
      subtotalCents: unit * r.quantity,
    };
  });

  const subtotalCents = items.reduce((acc, i) => acc + i.subtotalCents, 0);
  const totalQuantity = items.reduce((acc, i) => acc + i.quantity, 0);
  const currency = items[0]?.currency ?? "USD";

  return { items, subtotalCents, totalQuantity, currency };
}

// ---------- Admin queries ----------

export async function getAdminStats() {
  const [productsCount] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(products);
  const [activeProductsCount] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(products)
    .where(eq(products.isActive, true));
  const [ordersTodayRow] = await db
    .select({
      count: sql<number>`cast(count(*) as int)`,
      revenue: sql<number>`cast(coalesce(sum(${orders.totalCents}), 0) as int)`,
    })
    .from(orders)
    .where(sql`${orders.createdAt} > now() - interval '24 hours'`);
  const [ordersWeekRow] = await db
    .select({
      count: sql<number>`cast(count(*) as int)`,
      revenue: sql<number>`cast(coalesce(sum(${orders.totalCents}), 0) as int)`,
    })
    .from(orders)
    .where(sql`${orders.createdAt} > now() - interval '7 days'`);
  const [lowStockRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(productVariants)
    .where(sql`${productVariants.stock} < 5`);
  const [pendingOrdersRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(orders)
    .where(inArray(orders.status, ["paid", "fulfilled"]));

  return {
    totalProducts: productsCount.count,
    activeProducts: activeProductsCount.count,
    ordersToday: ordersTodayRow.count,
    revenueToday: ordersTodayRow.revenue,
    ordersWeek: ordersWeekRow.count,
    revenueWeek: ordersWeekRow.revenue,
    lowStock: lowStockRow.count,
    pendingFulfillment: pendingOrdersRow.count,
  };
}

export async function listAllProductsAdmin(opts: { q?: string } = {}) {
  const conditions = opts.q && opts.q.trim()
    ? [ilike(products.name, `%${opts.q.trim()}%`)]
    : [];
  const where = conditions.length ? and(...conditions) : undefined;

  const firstImageSub = db
    .select({
      productId: productImages.productId,
      url: sql<string>`min(${productImages.url})`.as("url"),
    })
    .from(productImages)
    .groupBy(productImages.productId)
    .as("first_image");

  const stockSub = db
    .select({
      productId: productVariants.productId,
      stock: sql<number>`cast(coalesce(sum(${productVariants.stock}), 0) as int)`.as("stock"),
      variants: sql<number>`cast(count(*) as int)`.as("variants"),
    })
    .from(productVariants)
    .groupBy(productVariants.productId)
    .as("stock_agg");

  return db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      basePriceCents: products.basePriceCents,
      currency: products.currency,
      isActive: products.isActive,
      categoryName: categories.name,
      imageUrl: firstImageSub.url,
      totalStock: stockSub.stock,
      variantCount: stockSub.variants,
      createdAt: products.createdAt,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(firstImageSub, eq(firstImageSub.productId, products.id))
    .leftJoin(stockSub, eq(stockSub.productId, products.id))
    .where(where)
    .orderBy(desc(products.createdAt));
}

export async function getProductForAdmin(id: string) {
  const [product] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!product) return null;
  const variants = await db
    .select()
    .from(productVariants)
    .where(eq(productVariants.productId, id))
    .orderBy(asc(productVariants.color), asc(productVariants.size));
  const images = await db
    .select()
    .from(productImages)
    .where(eq(productImages.productId, id))
    .orderBy(asc(productImages.position));
  return { ...product, variants, images };
}

export async function listAllOrdersAdmin(opts: { status?: string } = {}) {
  const where = opts.status
    ? eq(orders.status, opts.status as "pending" | "paid" | "fulfilled" | "shipped" | "delivered" | "cancelled" | "refunded")
    : undefined;
  return db
    .select({
      id: orders.id,
      email: orders.email,
      status: orders.status,
      totalCents: orders.totalCents,
      currency: orders.currency,
      createdAt: orders.createdAt,
      itemCount: sql<number>`cast(coalesce((select sum(quantity) from order_items where order_id = ${orders.id}), 0) as int)`,
    })
    .from(orders)
    .where(where)
    .orderBy(desc(orders.createdAt))
    .limit(100);
}

export async function getOrderForAdmin(orderId: string) {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  return { ...order, items };
}

export async function getOrdersForUser(userId: string) {
  const rows = await db
    .select({
      id: orders.id,
      status: orders.status,
      totalCents: orders.totalCents,
      currency: orders.currency,
      createdAt: orders.createdAt,
      itemCount: sql<number>`cast(coalesce(sum(${orderItems.quantity}), 0) as int)`,
    })
    .from(orders)
    .leftJoin(orderItems, eq(orderItems.orderId, orders.id))
    .where(eq(orders.userId, userId))
    .groupBy(orders.id)
    .orderBy(desc(orders.createdAt));
  return rows;
}

export async function getOrderForUser(orderId: string, userId: string) {
  const [order] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.userId, userId)))
    .limit(1);
  if (!order) return null;
  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));
  return { ...order, items };
}

export async function getRelatedProducts(productId: string, categoryId: string | null, limit = 4) {
  if (!categoryId) return [];
  const firstImageSub = db
    .select({
      productId: productImages.productId,
      url: sql<string>`min(${productImages.url})`.as("url"),
    })
    .from(productImages)
    .groupBy(productImages.productId)
    .as("first_image");

  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      basePriceCents: products.basePriceCents,
      currency: products.currency,
      brand: products.brand,
      imageUrl: firstImageSub.url,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(firstImageSub, eq(firstImageSub.productId, products.id))
    .where(and(eq(products.categoryId, categoryId), sql`${products.id} <> ${productId}`, eq(products.isActive, true)))
    .orderBy(desc(products.createdAt))
    .limit(limit);

  return attachColors(rows);
}
