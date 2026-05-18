import { Suspense } from "react";
import Link from "next/link";
import { Search, ShoppingBag, Menu, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CartCounter } from "@/components/layout/cart-counter";
import { UserMenu } from "@/components/layout/user-menu";

const navLinks = [
  { href: "/shop", label: "Shop All" },
  { href: "/c/men-tracksuits", label: "Men" },
  { href: "/c/women-tracksuits", label: "Women" },
  { href: "/c/kids-tracksuits", label: "Kids" },
  { href: "/c/sports", label: "Sports" },
  { href: "/c/daily-wear", label: "Daily Wear" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      {/* Top bar */}
      <div className="border-b bg-primary text-primary-foreground">
        <div className="container mx-auto flex h-9 items-center justify-between px-4 text-xs">
          <span>Free shipping on orders over $100</span>
          <div className="hidden items-center gap-4 sm:flex">
            <Link href="/help" className="hover:underline">Help</Link>
            <Link href="/account" className="hover:underline">My Account</Link>
            <span>USD</span>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="container mx-auto flex h-16 items-center gap-4 px-4">
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
          <Menu />
        </Button>

        <Link href="/" className="flex items-center">
          <span className="text-2xl font-bold tracking-tight">SPORTS<span className="text-muted-foreground">STORE</span></span>
        </Link>

        <nav className="ml-8 hidden flex-1 items-center gap-6 md:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-foreground/70 transition-colors hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-1 items-center justify-end gap-1 md:flex-initial">
          <Button variant="ghost" size="icon" aria-label="Search" asChild>
            <Link href="/search"><Search /></Link>
          </Button>
          <Button variant="ghost" size="icon" aria-label="Wishlist" className="hidden sm:inline-flex">
            <Heart />
          </Button>
          <Suspense
            fallback={
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-md" aria-hidden />
            }
          >
            <UserMenu />
          </Suspense>
          <Suspense
            fallback={
              <Link
                href="/cart"
                aria-label="Cart"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-accent"
              >
                <ShoppingBag className="h-4 w-4" />
              </Link>
            }
          >
            <CartCounter />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
