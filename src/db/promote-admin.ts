import { config } from "dotenv";
config({ path: ".env.local" });

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { users } from "./schema";
import { eq } from "drizzle-orm";

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error("Usage: npm run db:make-admin -- <email>");
    process.exit(1);
  }
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");

  const sql = neon(process.env.DATABASE_URL);
  const db = drizzle(sql);

  const updated = await db
    .update(users)
    .set({ role: "admin" })
    .where(eq(users.email, email))
    .returning({ id: users.id, email: users.email, role: users.role });

  if (updated.length === 0) {
    console.error(`No user found with email "${email}". Sign in once at /signin so the user is created, then re-run this script.`);
    process.exit(1);
  }

  console.log(`Promoted ${updated[0].email} to admin.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
