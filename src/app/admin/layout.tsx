import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutDashboard, Package, FolderTree, Receipt, ExternalLink } from "lucide-react";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: Receipt },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user) redirect("/signin?callbackUrl=/admin");
  if (role !== "admin") redirect("/account");

  return (
    <div className="container mx-auto grid gap-8 px-4 py-8 lg:grid-cols-[220px_1fr]">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Admin
        </p>
        <nav className="space-y-1">
          {nav.map((n) => {
            const Icon = n.icon;
            return (
              <Link
                key={n.href}
                href={n.href}
                className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-foreground/70 transition-colors hover:bg-accent hover:text-foreground"
              >
                <Icon className="h-4 w-4" />
                {n.label}
              </Link>
            );
          })}
          <Link
            href="/"
            className="mt-4 flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent"
          >
            <ExternalLink className="h-4 w-4" />
            View storefront
          </Link>
        </nav>
      </aside>
      <main>{children}</main>
    </div>
  );
}
