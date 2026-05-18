import NextAuth, { type NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { accounts, sessions, users, verificationTokens, carts } from "@/db/schema";

const providers: NextAuthConfig["providers"] = [];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  );
}

if (process.env.RESEND_API_KEY) {
  providers.push(
    Resend({
      apiKey: process.env.RESEND_API_KEY,
      from: process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev",
    }),
  );
}

export const config: NextAuthConfig = {
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  session: { strategy: "jwt" },
  providers,
  pages: { signIn: "/signin", verifyRequest: "/signin/verify" },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.uid = user.id;
        // role lives on the user row; pull it through on first sign-in
        token.role = (user as { role?: string }).role ?? "customer";
      }
      return token;
    },
    session({ session, token }) {
      if (token.uid && session.user) {
        session.user.id = String(token.uid);
        (session.user as { role?: string }).role = (token.role as string) ?? "customer";
      }
      return session;
    },
  },
  events: {
    // Merge anonymous (cookie) cart into the user's account on sign-in
    async signIn({ user }) {
      if (!user?.id) return;
      const store = await cookies();
      const cartId = store.get("cart_id")?.value;
      if (!cartId) return;
      try {
        await db.update(carts).set({ userId: user.id }).where(eq(carts.id, cartId));
      } catch (err) {
        console.error("[auth] cart merge failed:", err);
      }
    },
  },
  trustHost: true,
};

export const { handlers, auth, signIn, signOut } = NextAuth(config);
