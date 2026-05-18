import type { Metadata } from "next";
import Link from "next/link";
import { Package, MapPin, LogOut, User } from "lucide-react";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) redirect("/signin?callbackUrl=/account");
  const user = session.user;

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="mb-8 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">My Account</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {user?.name || user?.email ? `Signed in as ${user.name ?? user.email}` : "Welcome back."}
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        <Link
          href="/account/orders"
          className="group rounded-lg border p-6 transition-colors hover:bg-accent"
        >
          <Package className="h-6 w-6 text-muted-foreground transition-colors group-hover:text-foreground" />
          <h2 className="mt-4 text-lg font-semibold">Orders</h2>
          <p className="mt-1 text-sm text-muted-foreground">Track or review past orders.</p>
        </Link>

        <Link
          href="/account/addresses"
          className="group rounded-lg border p-6 transition-colors hover:bg-accent"
        >
          <MapPin className="h-6 w-6 text-muted-foreground transition-colors group-hover:text-foreground" />
          <h2 className="mt-4 text-lg font-semibold">Addresses</h2>
          <p className="mt-1 text-sm text-muted-foreground">Manage shipping addresses.</p>
        </Link>

        <Link
          href="/account/profile"
          className="group rounded-lg border p-6 transition-colors hover:bg-accent"
        >
          <User className="h-6 w-6 text-muted-foreground transition-colors group-hover:text-foreground" />
          <h2 className="mt-4 text-lg font-semibold">Profile</h2>
          <p className="mt-1 text-sm text-muted-foreground">Name, email, and password.</p>
        </Link>
      </div>

      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/" });
        }}
        className="mt-12"
      >
        <Button type="submit" variant="outline">
          <LogOut /> Sign out
        </Button>
      </form>
    </div>
  );
}
