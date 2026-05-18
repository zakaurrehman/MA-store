import Link from "next/link";
import { cn } from "@/lib/utils";

type Cat = { slug: string; name: string };

export function CategoryFilter({
  categories,
  activeSlug,
  basePath = "/shop",
}: {
  categories: Cat[];
  activeSlug?: string | null;
  basePath?: string;
}) {
  return (
    <aside className="space-y-6">
      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Category</h3>
        <ul className="space-y-2">
          <li>
            <Link
              href={basePath}
              className={cn(
                "block text-sm transition-colors",
                !activeSlug ? "font-semibold text-foreground" : "text-foreground/70 hover:text-foreground",
              )}
            >
              All Products
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/c/${c.slug}`}
                className={cn(
                  "block text-sm transition-colors",
                  activeSlug === c.slug ? "font-semibold text-foreground" : "text-foreground/70 hover:text-foreground",
                )}
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
