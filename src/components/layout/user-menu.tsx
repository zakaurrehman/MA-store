import Link from "next/link";
import { User } from "lucide-react";
import { auth } from "@/auth";

export async function UserMenu() {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    return (
      <Link
        href="/signin"
        aria-label="Sign in"
        className="inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors hover:bg-accent"
      >
        <User className="h-4 w-4" />
      </Link>
    );
  }

  const initial = (user.name ?? user.email ?? "?").trim().charAt(0).toUpperCase();
  return (
    <Link
      href="/account"
      aria-label={`Account (${user.name ?? user.email})`}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-foreground text-background text-xs font-semibold transition-opacity hover:opacity-90"
    >
      {initial}
    </Link>
  );
}
