# Sports Store — Project Plan

> Live, evolving plan. Update phase status as work progresses.
> Working folder name `sports-store` — rename when brand is finalized.

**Reference sites:** [prosix.com](https://prosix.com), [hamcospo.com](https://hamcospo.com)
**Source theme:** `c:\Users\hp\Desktop\Clothes Template` (visual reference only — rebuilt cleanly here)

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) + React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 + shadcn/ui + lucide-react |
| Database | Neon Postgres (serverless) |
| ORM | Drizzle ORM + `@neondatabase/serverless` HTTP driver |
| Auth | Auth.js v5 (NextAuth) with Drizzle adapter |
| Payments | Stripe Checkout (international) |
| Images | Vercel Blob or Cloudinary (TBD) |
| Email | Resend (order confirmations, contact form) |
| Validation | Zod |
| Deploy | Vercel |

---

## Phase Tracker

Legend: `[ ]` pending · `[~]` in progress · `[x]` done

### Phase 1 — Foundation `[x] DONE`
- [x] Scaffold Next.js 15 + TS + Tailwind 4 + App Router + src dir
- [x] Update `package.json` with full dependency set (Drizzle, Neon, Auth.js, Stripe, Resend, Zod, shadcn deps)
- [x] Install dependencies (404 packages)
- [x] Create folder structure: `src/db/`, `src/lib/`, `src/components/ui/`, `src/components/layout/`
- [x] Create `.env.local.example` documenting required env vars
- [x] Fix `.gitignore` so `.env*.example` is tracked but `.env*.local` is ignored
- [x] Configure Drizzle (`drizzle.config.ts`) pointing at Neon, reading `.env.local`
- [x] Define schema in `src/db/schema.ts` (12 tables): categories, products, product_variants, product_images, user + Auth.js tables (account, session, verificationToken), carts, cart_items, orders, order_items + relations + enums (`user_role`, `order_status`)
- [x] Generate + apply Drizzle migration `0000_spooky_wonder_man.sql` against Neon
- [x] Seed 5 categories (Men/Women/Kids tracksuits, Sports, Daily wear) + 3 sample products with variants + images
- [x] Add `components.json` for shadcn (Tailwind 4, new-york style, neutral base) + base `Button` component
- [x] Root layout + Header (top bar + main nav + cart/account icons) + Footer (4 columns + socials + newsletter CTA)
- [x] Home page with hero, category grid (5 tiles), best-sellers grid (4 tiles), CTA banner
- [x] Copy 31 legacy product/banner images into `public/images/products/`
- [x] Verify `npm run build` passes (TypeScript clean, 111 KB first-load JS, 5 static pages)
- [x] Verify `npm run dev` boots on http://localhost:3000 (HTTP 200, correct title + H1)

**Phase 1 completed:** 2026-05-19

### Phase 2 — Catalog `[x] DONE`
- [x] Home page (hero, category grid, new arrivals grid, CTA banner) wired to live DB
- [x] Shop page `/shop` with category sidebar + sort dropdown + pagination
- [x] Product detail page `/shop/[slug]` with image gallery (thumbnail rail), variant selector (color + size with out-of-stock dimming), "Add to cart" button (Phase 3 wiring pending), related products
- [x] Category landing pages `/c/[categorySlug]`
- [x] Search page `/search?q=...` (basic ILIKE)
- [x] SEO metadata per page (title template `%s · SportsStore`) + Open Graph image on product detail
- [x] 404 page (`not-found.tsx`)
- [x] `src/db/queries.ts` with `listCategories`, `getCategoryBySlug`, `listProducts`, `getProductBySlug`, `getFeaturedProducts`, `getRelatedProducts`
- [x] Reusable components: `ProductCard`, `ProductGallery` (client), `VariantSelector` (client), `SortSelect` (client), `Pagination`, `CategoryFilter`, `SearchInput` (client)
- [x] Build verified clean. 6 routes built. Smoke-tested 15+ URLs (sort, pagination, every category, search w/ and w/o results, 404) — all green.

**Phase 2 completed:** 2026-05-19

**Known item for Phase 3:** Variant selector currently `alert()`s on add-to-cart — to be wired up in cart phase.

### Phase 3 — Cart & Checkout `[x] DONE`
- [x] DB-backed cart with cookie-keyed `cart_id` (httpOnly, 30-day, same-site lax)
- [x] `src/lib/cart.ts` helpers: `getCartId`, `getOrCreateCartId`, `addItem` (upsert + qty increment), `updateItem`, `removeItem`, `clearCart`, `getItemCount`
- [x] Server actions: `addToCartAction`, `updateCartItemAction`, `removeCartItemAction`, `createCheckoutSessionAction`
- [x] VariantSelector now actually adds to cart with optimistic UI ("Added to cart" check + auto-revert)
- [x] `/cart` page with line items, qty +/- controls, remove, totals (subtotal + shipping + grand total), empty state, sticky order summary, free-shipping-over-$100 rule
- [x] `CartCounter` in header — server component, Suspense-rendered, badge with live item count
- [x] Stripe Checkout session creation via server action (`createCheckoutSessionAction`)
   - Sends Stripe line items with product name, variant label (color/size), image URL, `variantId` in product metadata
   - International shipping (US/CA/GB/AU/DE/FR/PK/AE allowed countries)
   - `success_url` includes `{CHECKOUT_SESSION_ID}` template var; `cancel_url` returns to `/checkout/cancel`
   - Passes `cartId` in session metadata so the webhook can clear the cart
- [x] `/checkout/success` — confirmation page; if `STRIPE_SECRET_KEY` set, retrieves session and shows total + email
- [x] `/checkout/cancel` — friendly "no charge made, cart preserved" message
- [x] `/api/stripe/webhook` POST handler (Node runtime):
   - Verifies signature via `STRIPE_WEBHOOK_SECRET`
   - Idempotent on `stripe_session_id`
   - On `checkout.session.completed`: writes `orders` + `order_items` (with snapshots), decrements `productVariants.stock` (clamped to 0), deletes the cart + cart_items, fires order confirmation email
   - Returns 503 cleanly if Stripe envs unset, 405 on GET (verified)
- [x] `src/lib/email.ts` — Resend client, plain-HTML order confirmation template (logs only if `RESEND_API_KEY` unset, doesn't crash)
- [x] `.env.local.example` updated with Stripe CLI / webhook setup instructions
- [x] Build verified clean — 11 routes total

**Phase 3 completed:** 2026-05-19

**To go live with payments:**
1. Add `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` from https://dashboard.stripe.com/test/apikeys to `.env.local`
2. Install Stripe CLI, then run `stripe listen --forward-to localhost:3000/api/stripe/webhook` and paste the printed `whsec_...` into `STRIPE_WEBHOOK_SECRET`
3. Add `RESEND_API_KEY` from resend.com to enable order confirmation emails
4. Restart `npm run dev` and try a full checkout with test card `4242 4242 4242 4242`

### Phase 4 — Auth & Account `[x] DONE`
- [x] `src/auth.ts` — Auth.js v5 with `DrizzleAdapter`, JWT session strategy
- [x] Google OAuth provider (auto-skipped if `AUTH_GOOGLE_ID`/`SECRET` not set)
- [x] Resend email magic-link provider (auto-skipped if `RESEND_API_KEY` not set)
- [x] `AUTH_SECRET` auto-generated and written to `.env.local` (Node crypto, 32-byte base64)
- [x] Route handler `/api/auth/[...nextauth]/route.ts`
- [x] `middleware.ts` — protects `/account/*` and `/admin/*`, admin role check
- [x] Page-level redirects on `/account` + `/account/orders` (defence-in-depth + works around matcher quirk)
- [x] `/signin` page with Google button + email-link form; auto-detects which providers are configured; shows setup hint if neither is set
- [x] `/signin/verify` "check your email" page (used by Resend magic-link provider)
- [x] `/account` dashboard with Orders / Addresses / Profile cards + sign-out form
- [x] `/account/orders` list with status badges (paid/shipped/etc) + empty state
- [x] `/account/orders/[orderId]` detail with line items, totals, shipping address
- [x] `UserMenu` component in header — shows initial-avatar when signed in, sign-in icon when not
- [x] `events.signIn` callback in auth.ts merges cookie cart into the signed-in user
- [x] Webhook now reads `carts.userId` and stamps the order with it, so logged-in orders appear in `/account/orders`
- [x] `getOrdersForUser` + `getOrderForUser` queries
- [x] `.env.local.example` updated with Google OAuth setup steps + Resend dual-purpose note
- [x] Build verified clean — 16 routes total (incl. `/signin`, `/account/*`, `/api/auth/[...nextauth]`)

**Phase 4 completed:** 2026-05-19

**To enable sign-in providers:**
- **Google**: Create OAuth client at https://console.cloud.google.com/apis/credentials, redirect URI `http://localhost:3000/api/auth/callback/google`, paste id/secret into `.env.local`, restart dev
- **Email magic-link**: Just set `RESEND_API_KEY` (same key used for order confirmations) and restart dev

**Deferred to Phase 5 or later:**
- [ ] Address book CRUD (placeholder cards on /account)
- [ ] Profile edit page (placeholder)

### Phase 5 — Admin Panel `[x] DONE`
- [x] `src/app/admin/layout.tsx` — sidebar layout, role-gated (redirects unauth → `/signin`, non-admin → `/account`)
- [x] `src/db/promote-admin.ts` script + `npm run db:make-admin -- email@x.com` to elevate users
- [x] `/admin` dashboard with 4 KPI cards (24h revenue, 7d revenue, pending fulfillment, low-stock variants) + recent orders list
- [x] `/admin/products` list with search + thumbnail + price + total stock + variant count + active/draft badge
- [x] `/admin/products/new` — create form (core fields)
- [x] `/admin/products/[id]` — edit core fields + variant table (add/remove + SKU/size/color/stock) + image grid (add/remove URL-based) + archive/activate
- [x] `/admin/categories` — single-page editor: add form on top, inline edit/delete rows below
- [x] `/admin/orders` — paginated list (top 100) with status pill filters (all/pending/paid/fulfilled/shipped/delivered/cancelled/refunded)
- [x] `/admin/orders/[id]` — line items, summary, customer info (registered vs guest), shipping address, status dropdown + Update button
- [x] Server actions for every mutation (Drizzle write + `revalidatePath` for storefront caches + admin pages)
- [x] Admin queries: `getAdminStats`, `listAllProductsAdmin`, `getProductForAdmin`, `listAllOrdersAdmin`, `getOrderForAdmin`
- [x] All admin routes verified — 307 redirect to /signin when unauthenticated
- [x] Build clean — 23 routes total

**Phase 5 completed:** 2026-05-19

**To use the admin panel:**
1. Sign in via `/signin` (Google or email magic-link)
2. Open a new terminal in the project and run: `npm run db:make-admin -- your@email.com`
3. Sign out and sign back in (so the new role flows through the JWT)
4. Visit `/admin` — full panel access

**Known V1 limitations (intentional):**
- Image management is URL-based (paste a path or external URL) — Vercel Blob upload deferred to Phase 6
- No bulk actions or CSV export — single-row operations only
- Category sort by `position` field; no drag-reorder yet (edit number to reorder)
- Variant pricing override field is in the schema but no UI for it yet (uses base price for now)

### Phase 6 — Polish & Deploy `[x] DONE`
- [x] `/about` — hero, story, values grid, CTA
- [x] `/contact` — form with `useActionState` + Zod-validated Resend-backed server action (logs if no key), success state, sidebar
- [x] `/blog` + `/blog/[slug]` — 3 written posts, SSG via `generateStaticParams`, OG metadata, related posts; content in `src/content/blog-posts.ts` (swap for MDX/CMS later)
- [x] `/privacy` + `/terms` — written placeholder legal pages (flagged for lawyer review)
- [x] `app/sitemap.ts` — 29 URLs (static + categories + active products + blog), hourly revalidate
- [x] `app/robots.ts` — disallows /admin, /account, /api, /cart, /checkout; points to sitemap
- [x] `metadataBase` set on root layout (resolves OG/Twitter image URLs from `NEXT_PUBLIC_SITE_URL`)
- [x] Performance: all images via `next/image` with explicit `sizes`, blog SSG, shared JS ~102 KB, biggest page 122 KB
- [x] `README.md` rewritten with full Vercel + Neon prod-branch + Stripe webhook + custom-domain deployment guide
- [x] Build verified clean — 33 routes (static, SSG, and dynamic mix)
- [x] Copied legacy blog images into `public/images/products/`

**Phase 6 completed:** 2026-05-19

---

## PROJECT COMPLETE — all 6 phases done (2026-05-19)

The store is feature-complete and runs end to end locally. Remaining work is operational, not code:

1. **Add real credentials to `.env.local`** (Stripe test keys, Resend key, Google OAuth) and restart dev to exercise live checkout / sign-in / emails
2. **Deploy** — push to GitHub, import to Vercel, set env vars, point `DATABASE_URL` at a Neon `production` branch (see README "Deploying to Vercel")
3. **Legal** — have a lawyer review `/privacy` and `/terms` before taking real orders
4. **Brand** — rename `sports-store`, replace the SPORTSSTORE wordmark with a real logo, finalize copy

### Deferred enhancements (nice-to-have, not blocking launch)
- [ ] Vercel Blob / Cloudinary image upload in admin (currently URL-paste)
- [ ] Address book + profile-edit pages (placeholder cards on /account)
- [ ] Per-variant price override UI (schema supports it)
- [ ] Postgres full-text search (currently ILIKE on name)
- [ ] Cart drawer/flyout (currently full /cart page)
- [ ] Drag-reorder for categories; bulk admin actions; CSV export
- [ ] Re-enable ESLint in build (pinned eslint-config-next vs Next 15.5 flat-config mismatch — `npm run lint` works standalone)
- [ ] Wishlist (heart icon in header is a placeholder)
- [ ] Lighthouse audit on the deployed URL

---

## Open Questions

- Brand name + logo (currently `sports-store` placeholder)
- Currency display (USD assumed — confirm)
- Shipping rates / zones model (flat? Stripe shipping rates? custom?)
- Image hosting: Vercel Blob (simpler, same-vendor) vs Cloudinary (more features) — decide before Phase 5
- Inventory: per-variant stock vs unlimited — assumed per-variant in schema
- Returns / refunds workflow — defer to post-launch

## Env Vars Required (to be filled in `.env.local`)

```
DATABASE_URL=postgres://...neon.tech/...    # Neon connection string
AUTH_SECRET=                                # generate via `openssl rand -base64 32`
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
RESEND_API_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```
