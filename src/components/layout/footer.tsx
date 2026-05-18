import Link from "next/link";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";

const sections = [
  {
    title: "Shop",
    links: [
      { href: "/c/men-tracksuits", label: "Men's Tracksuits" },
      { href: "/c/women-tracksuits", label: "Women's Tracksuits" },
      { href: "/c/kids-tracksuits", label: "Kids' Tracksuits" },
      { href: "/c/sports", label: "Sportswear" },
      { href: "/c/daily-wear", label: "Daily Wear" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/help/shipping", label: "Shipping & Returns" },
      { href: "/help/size-guide", label: "Size Guide" },
      { href: "/help/faq", label: "FAQ" },
      { href: "/contact", label: "Contact Us" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/blog", label: "Blog" },
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t bg-secondary/30">
      <div className="container mx-auto px-4 py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link href="/" className="text-2xl font-bold tracking-tight">
              SPORTS<span className="text-muted-foreground">STORE</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm text-muted-foreground">
              Premium tracksuits and sportswear for performance and daily wear. Built for athletes,
              styled for everyone.
            </p>
            <div className="mt-6 flex gap-3">
              {[Instagram, Facebook, Twitter, Youtube].map((Icon, i) => (
                <Link
                  key={i}
                  href="#"
                  aria-label="Social link"
                  className="flex h-9 w-9 items-center justify-center rounded-full border transition-colors hover:bg-foreground hover:text-background"
                >
                  <Icon className="h-4 w-4" />
                </Link>
              ))}
            </div>
          </div>

          {sections.map((s) => (
            <div key={s.title}>
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">{s.title}</h3>
              <ul className="space-y-3">
                {s.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t pt-8 text-sm text-muted-foreground md:flex-row">
          <p>&copy; {new Date().getFullYear()} SportsStore. All rights reserved.</p>
          <p>Made with Next.js, Neon &amp; Stripe.</p>
        </div>
      </div>
    </footer>
  );
}
