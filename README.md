# SportsStore

E-commerce store for premium tracksuits and sportswear. Built on Next.js 15 (App Router) + TypeScript + Tailwind 4 + Drizzle ORM + Neon Postgres + Stripe + Auth.js, deploying to Vercel.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router), React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 + lucide-react |
| Database | Neon Postgres (serverless) |
| ORM | Drizzle ORM + `@neondatabase/serverless` HTTP driver |
| Auth | Auth.js v5 (Google + Resend magic-link), JWT sessions |
| Payments | Stripe Checkout |
| Email | Resend (order confirmations + magic-link + contact form) |
| Validation | Zod |
| Deploy | Vercel |

## Local development

```bash
# 1. Install dependencies
npm install

# 2. Configure .env.local (copy .env.local.example as a starting point)
#    Minimum required to boot: DATABASE_URL + AUTH_SECRET

# 3. Apply database migrations and seed sample data
npm run db:migrate
npm run db:seed

# 4. Start the dev server
npm run dev
# -> http://localhost:3000
```

### Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Local dev server with HMR |
| `npm run build` | Production build |
| `npm run start` | Start production build |
| `npm run lint` | ESLint |
| `npm run db:generate` | Generate Drizzle migration files from the schema |
| `npm run db:migrate` | Apply migrations to the database in `DATABASE_URL` |
| `npm run db:push` | Push schema changes directly (dev only — interactive) |
| `npm run db:studio` | Open Drizzle Studio for visual DB inspection |
| `npm run db:seed` | Wipe + reseed sample categories, products, variants |
| `npm run db:make-admin -- email@example.com` | Elevate a user to admin role |

## Project structure

```
src/
├── app/
│   ├── (storefront)               home, shop, c/[slug], cart, checkout, search
│   ├── account/                   signed-in user dashboard + order history
│   ├── admin/                     role-gated admin panel
│   ├── api/auth/[...nextauth]/    Auth.js handler
│   ├── api/stripe/webhook/        Stripe webhook listener
│   ├── blog/                      static blog (content/blog-posts.ts)
│   ├── about, contact, privacy, terms
│   ├── sitemap.ts, robots.ts
│   └── signin/                    Auth.js sign-in page
├── components/                    UI building blocks
├── content/blog-posts.ts          blog post array (swap for MDX/CMS later)
├── db/
│   ├── schema.ts                  Drizzle schema (12 tables)
│   ├── queries.ts                 reusable server-side queries
│   ├── index.ts                   db client (neon-http)
│   ├── migrate.ts, seed.ts, promote-admin.ts
│   └── migrations/                generated SQL
├── lib/
│   ├── cart.ts                    cookie-keyed cart helpers
│   ├── stripe.ts                  Stripe SDK init
│   ├── email.ts                   Resend client + order confirmation template
│   └── utils.ts                   cn(), formatPrice()
├── auth.ts                        Auth.js config
└── middleware.ts                  protects /account and /admin
```

## Environment variables

See `.env.local.example` for the full list with setup instructions. Summary:

| Var | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | Neon Postgres connection string (pooled) |
| `AUTH_SECRET` | yes | Auth.js JWT signing key |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | optional | Google OAuth sign-in |
| `RESEND_API_KEY` | optional | Email magic-link sign-in + order confirmation + contact form |
| `RESEND_FROM_EMAIL` | optional | From-address for outbound email |
| `STRIPE_SECRET_KEY` | optional | Enables checkout |
| `STRIPE_WEBHOOK_SECRET` | optional | Required for the order webhook to verify signatures |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | optional | Stripe client SDK |
| `NEXT_PUBLIC_SITE_URL` | yes for prod | Stripe redirect URLs, OG image URLs, sitemap |

The site **boots and runs without any optional vars**. Features degrade gracefully: no Stripe key → checkout button shows a friendly error; no Google/Resend → sign-in page shows a hint instead of providers.

## Becoming an admin

After signing in once with your email:

```bash
npm run db:make-admin -- your@email.com
# then sign out and sign back in so the JWT picks up the new role
```

Visit `/admin` to manage products, categories, and orders.

## Deploying to Vercel

### One-time setup

1. **Push the repo to GitHub** (or GitLab/Bitbucket).
2. Go to https://vercel.com/new and import the repo.
3. Vercel auto-detects Next.js. The default build command (`npm run build`) is correct.
4. Add **environment variables** under Project Settings → Environment Variables. At minimum:
   - `DATABASE_URL` (Neon production branch — see below)
   - `AUTH_SECRET` (regenerate for production: `openssl rand -base64 32`)
   - `NEXT_PUBLIC_SITE_URL` (your final domain, e.g. `https://sportsstore.com`)
   - Whatever Stripe / Resend / Google keys you want enabled
5. Deploy.

### Neon database setup

Use a separate Neon branch for production (don't share the dev branch):

1. In the Neon console, create a new branch from `main` called `production`
2. Grab its pooled connection string
3. Paste as `DATABASE_URL` in Vercel env vars

Then apply migrations against the production branch one time, by running locally with the prod connection string:

```bash
# PowerShell
$env:DATABASE_URL="postgres://...prod.neon.tech/..."; npm run db:migrate
$env:DATABASE_URL="postgres://...prod.neon.tech/..."; npm run db:seed   # optional sample data
```

### Stripe webhook (production)

Your webhook is exposed at `https://yourdomain.com/api/stripe/webhook`. In the Stripe dashboard:

1. Developers → Webhooks → Add endpoint
2. Endpoint URL: `https://yourdomain.com/api/stripe/webhook`
3. Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`
4. Copy the signing secret (`whsec_...`) into Vercel env vars as `STRIPE_WEBHOOK_SECRET`
5. Redeploy

### Custom domain

Vercel → Project → Domains → add your domain and follow the DNS instructions. Update `NEXT_PUBLIC_SITE_URL` to match, and update the Google OAuth redirect URI to `https://yourdomain.com/api/auth/callback/google`.

## License

Proprietary. All rights reserved.

# MA-store
