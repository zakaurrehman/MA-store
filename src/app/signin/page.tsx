import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";

export const metadata: Metadata = { title: "Sign in" };

type SP = Promise<{ callbackUrl?: string; error?: string }>;

export default async function SignInPage({ searchParams }: { searchParams: SP }) {
  const session = await auth();
  const { callbackUrl, error } = await searchParams;
  if (session?.user) redirect(callbackUrl ?? "/account");

  const hasGoogle = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
  const hasEmail = Boolean(process.env.RESEND_API_KEY);

  return (
    <div className="container mx-auto flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-bold tracking-tight">Sign in</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Track orders, save addresses, and check out faster.
        </p>

        {error ? (
          <p className="mt-6 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            Sign-in failed. Please try again.
          </p>
        ) : null}

        <div className="mt-8 space-y-3">
          {hasGoogle ? (
            <form
              action={async () => {
                "use server";
                await signIn("google", { redirectTo: callbackUrl ?? "/account" });
              }}
            >
              <Button type="submit" variant="outline" size="lg" className="w-full">
                <GoogleIcon /> Continue with Google
              </Button>
            </form>
          ) : null}

          {hasEmail ? (
            <>
              {hasGoogle ? (
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">or</span>
                  </div>
                </div>
              ) : null}
              <form
                action={async (formData) => {
                  "use server";
                  await signIn("resend", { email: formData.get("email"), redirectTo: callbackUrl ?? "/account" });
                }}
                className="space-y-3"
              >
                <label className="block">
                  <span className="sr-only">Email</span>
                  <input
                    name="email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </label>
                <Button type="submit" size="lg" className="w-full">
                  <Mail /> Email me a sign-in link
                </Button>
              </form>
            </>
          ) : null}

          {!hasGoogle && !hasEmail ? (
            <div className="rounded-md border border-dashed p-4 text-sm">
              <p className="font-medium">No sign-in providers configured yet.</p>
              <p className="mt-2 text-muted-foreground">
                Add <code className="rounded bg-muted px-1">AUTH_GOOGLE_ID</code> /
                {" "}<code className="rounded bg-muted px-1">AUTH_GOOGLE_SECRET</code> or
                {" "}<code className="rounded bg-muted px-1">RESEND_API_KEY</code> to{" "}
                <code className="rounded bg-muted px-1">.env.local</code> and restart{" "}
                <code className="rounded bg-muted px-1">npm run dev</code>.
              </p>
            </div>
          ) : null}
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          By continuing you agree to our{" "}
          <Link href="/terms" className="underline">Terms</Link> &amp;{" "}
          <Link href="/privacy" className="underline">Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 16 18.9 13 24 13c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.1 4 9.3 8.6 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35 26.7 36 24 36c-5.2 0-9.7-3.3-11.3-8l-6.5 5C9.2 39.4 16 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4.1 5.6l6.2 5.2C40.8 35.5 44 30.2 44 24c0-1.3-.1-2.3-.4-3.5z"/>
    </svg>
  );
}
