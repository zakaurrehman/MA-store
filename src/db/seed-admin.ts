import { config } from "dotenv";
config({ path: ".env.local" });

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { users } from "./schema";
import { eq } from "drizzle-orm";

const email = process.argv[2];
if (!email) {
  console.error("Usage: tsx src/db/seed-admin.ts <email>");
  process.exit(1);
}

const sqlClient = neon(process.env.DATABASE_URL!);
const db = drizzle(sqlClient);

async function main() {
  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (existing.length > 0) {
    await db.update(users).set({ role: "admin" }).where(eq(users.email, email));
    console.log(`✓ Existing user "${email}" promoted to admin.`);
  } else {
    await db.insert(users).values({
      id: crypto.randomUUID(),
      email,
      name: email.split("@")[0],
      emailVerified: new Date(),
      role: "admin",
    });
    console.log(`✓ Admin user "${email}" created.`);
  }

  console.log("Sign in at /signin and you'll have full admin access at /admin.");
}

main().catch((err) => { console.error(err); process.exit(1); });
