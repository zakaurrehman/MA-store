import Link from "next/link";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  page: number;
  pages: number;
  basePath: string;
  searchParams: Record<string, string | string[] | undefined>;
};

function buildHref(basePath: string, params: Record<string, string | string[] | undefined>, page: number) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (k === "page" || v == null) continue;
    if (Array.isArray(v)) v.forEach((x) => sp.append(k, x));
    else sp.set(k, v);
  }
  if (page > 1) sp.set("page", String(page));
  const q = sp.toString();
  return q ? `${basePath}?${q}` : basePath;
}

export function Pagination({ page, pages, basePath, searchParams }: Props) {
  if (pages <= 1) return null;
  const prevHref = buildHref(basePath, searchParams, Math.max(1, page - 1));
  const nextHref = buildHref(basePath, searchParams, Math.min(pages, page + 1));

  return (
    <nav className="mt-12 flex items-center justify-center gap-2" aria-label="Pagination">
      <Link
        href={prevHref}
        aria-disabled={page === 1}
        className={cn(
          "inline-flex h-9 items-center gap-1 rounded-md border px-3 text-sm",
          page === 1 ? "pointer-events-none opacity-50" : "hover:bg-accent",
        )}
      >
        <ChevronLeft className="h-4 w-4" /> Prev
      </Link>
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={buildHref(basePath, searchParams, p)}
          className={cn(
            "inline-flex h-9 min-w-9 items-center justify-center rounded-md border px-3 text-sm",
            p === page ? "bg-primary text-primary-foreground" : "hover:bg-accent",
          )}
        >
          {p}
        </Link>
      ))}
      <Link
        href={nextHref}
        aria-disabled={page === pages}
        className={cn(
          "inline-flex h-9 items-center gap-1 rounded-md border px-3 text-sm",
          page === pages ? "pointer-events-none opacity-50" : "hover:bg-accent",
        )}
      >
        Next <ChevronRight className="h-4 w-4" />
      </Link>
    </nav>
  );
}
