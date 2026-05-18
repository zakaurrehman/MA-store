import { config } from "dotenv";
config({ path: ".env.local" });

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import {
  categories,
  products,
  productVariants,
  productImages,
  cartItems,
  carts,
  orderItems,
  orders,
} from "./schema";
import { sql } from "drizzle-orm";

type Product = {
  slug: string;
  name: string;
  description: string;
  basePriceCents: number;
  categorySlug: string;
  brand: string;
  colors: string[];
  sizes: string[];
  images: string[];
};

const SIZES_ADULT = ["S", "M", "L", "XL", "XXL"];
const SIZES_KIDS = ["4-5Y", "6-7Y", "8-9Y", "10-11Y", "12-13Y"];

const SEED_PRODUCTS: Product[] = [
  // Men's tracksuits
  {
    slug: "performance-tracksuit-black",
    name: "Performance Tracksuit",
    description:
      "Engineered for movement. Lightweight breathable fabric with a tapered fit. Two-piece set: zip-up jacket + jogger.",
    basePriceCents: 5999,
    categorySlug: "men-tracksuits",
    brand: "House Brand",
    colors: ["Black", "Navy", "Charcoal"],
    sizes: SIZES_ADULT,
    images: ["/images/products/product-01.jpg", "/images/products/product-detail-01.jpg"],
  },
  {
    slug: "elite-training-tracksuit",
    name: "Elite Training Tracksuit",
    description:
      "Premium poly-cotton blend with reinforced seams. Built for high-intensity sessions and casual wear alike.",
    basePriceCents: 7499,
    categorySlug: "men-tracksuits",
    brand: "House Brand",
    colors: ["Black", "Olive"],
    sizes: SIZES_ADULT,
    images: ["/images/products/product-05.jpg", "/images/products/product-detail-02.jpg"],
  },
  {
    slug: "classic-zip-tracksuit",
    name: "Classic Zip Tracksuit",
    description: "A timeless silhouette with modern fit. Soft brushed interior for all-day comfort.",
    basePriceCents: 4999,
    categorySlug: "men-tracksuits",
    brand: "House Brand",
    colors: ["Grey", "Black", "Burgundy"],
    sizes: SIZES_ADULT,
    images: ["/images/products/product-07.jpg"],
  },

  // Women's tracksuits
  {
    slug: "studio-tracksuit-pink",
    name: "Studio Tracksuit",
    description: "Stretch jersey set for studio and street. Cropped jacket and high-rise jogger.",
    basePriceCents: 6499,
    categorySlug: "women-tracksuits",
    brand: "House Brand",
    colors: ["Pink", "Sage", "Cream"],
    sizes: SIZES_ADULT,
    images: ["/images/products/product-03.jpg", "/images/products/product-detail-03.jpg"],
  },
  {
    slug: "lounge-set-cream",
    name: "Lounge Set",
    description: "Buttery-soft modal blend. The most comfortable thing in your wardrobe.",
    basePriceCents: 5499,
    categorySlug: "women-tracksuits",
    brand: "House Brand",
    colors: ["Cream", "Dusty Rose", "Black"],
    sizes: SIZES_ADULT,
    images: ["/images/products/product-09.jpg"],
  },
  {
    slug: "run-club-tracksuit",
    name: "Run Club Tracksuit",
    description: "Reflective trims, side zips, moisture-wicking. Designed with runners in mind.",
    basePriceCents: 6999,
    categorySlug: "women-tracksuits",
    brand: "House Brand",
    colors: ["Black", "Lavender"],
    sizes: SIZES_ADULT,
    images: ["/images/products/product-11.jpg"],
  },

  // Kids' tracksuits
  {
    slug: "kids-classic-tracksuit",
    name: "Kids' Classic Tracksuit",
    description: "Built tough for school, sport, and the playground. Easy-pull elastic waist.",
    basePriceCents: 3499,
    categorySlug: "kids-tracksuits",
    brand: "House Brand",
    colors: ["Navy", "Red", "Black"],
    sizes: SIZES_KIDS,
    images: ["/images/products/product-13.jpg"],
  },
  {
    slug: "kids-color-block-set",
    name: "Kids' Color Block Set",
    description: "Bright two-tone design that kids love. Soft fleece interior.",
    basePriceCents: 3999,
    categorySlug: "kids-tracksuits",
    brand: "House Brand",
    colors: ["Blue/Yellow", "Pink/White"],
    sizes: SIZES_KIDS,
    images: ["/images/products/product-15.jpg"],
  },

  // Sportswear
  {
    slug: "training-jacket-black",
    name: "Training Jacket",
    description: "Standalone shell jacket. Water-resistant finish, packable hood.",
    basePriceCents: 4499,
    categorySlug: "sports",
    brand: "House Brand",
    colors: ["Black", "Navy"],
    sizes: SIZES_ADULT,
    images: ["/images/products/product-02.jpg"],
  },
  {
    slug: "jogger-pant-tapered",
    name: "Tapered Jogger Pant",
    description: "Buy the bottoms alone. Slim through leg, elastic cuff, deep zip pockets.",
    basePriceCents: 3499,
    categorySlug: "sports",
    brand: "House Brand",
    colors: ["Black", "Grey", "Olive", "Navy"],
    sizes: SIZES_ADULT,
    images: ["/images/products/product-04.jpg"],
  },
  {
    slug: "performance-tee",
    name: "Performance Tee",
    description: "Lightweight technical tee. Moisture-wicking, anti-odor treatment.",
    basePriceCents: 1999,
    categorySlug: "sports",
    brand: "House Brand",
    colors: ["White", "Black", "Heather Grey", "Sage"],
    sizes: SIZES_ADULT,
    images: ["/images/products/product-06.jpg"],
  },

  // Daily wear
  {
    slug: "everyday-tracksuit-navy",
    name: "Everyday Tracksuit",
    description: "Soft fleece, comfort cut for daily wear. Pairs with everything.",
    basePriceCents: 4999,
    categorySlug: "daily-wear",
    brand: "House Brand",
    colors: ["Navy", "Charcoal", "Black"],
    sizes: SIZES_ADULT,
    images: ["/images/products/product-08.jpg"],
  },
  {
    slug: "weekend-hoodie",
    name: "Weekend Hoodie",
    description: "Heavyweight cotton fleece. The hoodie you reach for on the weekend.",
    basePriceCents: 3999,
    categorySlug: "daily-wear",
    brand: "House Brand",
    colors: ["Sand", "Slate", "Black", "Forest"],
    sizes: SIZES_ADULT,
    images: ["/images/products/product-10.jpg"],
  },
  {
    slug: "lounge-pant-relaxed",
    name: "Relaxed Lounge Pant",
    description: "Drawstring waist, wide leg, brushed inside. For weekends at home.",
    basePriceCents: 3299,
    categorySlug: "daily-wear",
    brand: "House Brand",
    colors: ["Oatmeal", "Black", "Slate"],
    sizes: SIZES_ADULT,
    images: ["/images/products/product-12.jpg"],
  },
];

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  const client = neon(process.env.DATABASE_URL);
  const db = drizzle(client);

  console.log("Clearing existing catalog + cart + order data...");
  await db.execute(sql`TRUNCATE TABLE order_items, orders, cart_items, carts, product_images, product_variants, products, categories RESTART IDENTITY CASCADE`);

  console.log("Seeding categories...");
  const insertedCategories = await db
    .insert(categories)
    .values([
      { slug: "men-tracksuits", name: "Men's Tracksuits", position: 1 },
      { slug: "women-tracksuits", name: "Women's Tracksuits", position: 2 },
      { slug: "kids-tracksuits", name: "Kids' Tracksuits", position: 3 },
      { slug: "sports", name: "Sportswear", position: 4 },
      { slug: "daily-wear", name: "Daily Wear", position: 5 },
    ])
    .returning();

  const byslug = Object.fromEntries(insertedCategories.map((c) => [c.slug, c.id]));

  console.log(`Seeding ${SEED_PRODUCTS.length} products...`);
  for (const p of SEED_PRODUCTS) {
    const [product] = await db
      .insert(products)
      .values({
        slug: p.slug,
        name: p.name,
        description: p.description,
        basePriceCents: p.basePriceCents,
        categoryId: byslug[p.categorySlug],
        brand: p.brand,
      })
      .returning();

    await db.insert(productImages).values(
      p.images.map((url, i) => ({
        productId: product.id,
        url,
        alt: `${p.name} — image ${i + 1}`,
        position: i,
      })),
    );

    const variantRows: typeof productVariants.$inferInsert[] = [];
    for (const color of p.colors) {
      for (const size of p.sizes) {
        variantRows.push({
          productId: product.id,
          sku: `${p.slug}-${color.toLowerCase().replace(/[^a-z0-9]+/g, "")}-${size.toLowerCase().replace(/[^a-z0-9]+/g, "")}`,
          size,
          color,
          stock: 10 + Math.floor(Math.random() * 30),
        });
      }
    }
    await db.insert(productVariants).values(variantRows);
  }

  console.log("Seed complete:");
  console.log(`  - ${insertedCategories.length} categories`);
  console.log(`  - ${SEED_PRODUCTS.length} products`);
  console.log(`  - ${SEED_PRODUCTS.reduce((acc, p) => acc + p.colors.length * p.sizes.length, 0)} variants`);

  void cartItems;
  void carts;
  void orderItems;
  void orders;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
