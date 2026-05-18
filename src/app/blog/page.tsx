import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BLOG_POSTS } from "@/content/blog-posts";

export const metadata: Metadata = {
  title: "Blog",
  description: "Tracksuit care guides, behind-the-scenes posts, and product news.",
};

export default function BlogIndexPage() {
  const [feature, ...rest] = BLOG_POSTS;

  return (
    <div className="container mx-auto px-4 py-16">
      <header className="mb-12 max-w-2xl">
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Journal</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Stories from behind the scenes, care guides, and the occasional product drop.
        </p>
      </header>

      {feature ? (
        <Link href={`/blog/${feature.slug}`} className="group mb-16 grid gap-8 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-secondary">
            <Image
              src={feature.coverImage}
              alt={feature.title}
              fill
              priority
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
          <div className="flex flex-col justify-center">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Featured
            </p>
            <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight md:text-4xl">
              {feature.title}
            </h2>
            <p className="mt-4 text-muted-foreground">{feature.excerpt}</p>
            <p className="mt-6 text-xs text-muted-foreground">
              {formatDate(feature.publishedAt)} · {feature.readingMinutes} min read
            </p>
          </div>
        </Link>
      ) : null}

      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="group">
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-secondary">
              <Image
                src={p.coverImage}
                alt={p.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              />
            </div>
            <h3 className="mt-4 text-xl font-semibold leading-tight">{p.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{p.excerpt}</p>
            <p className="mt-3 text-xs text-muted-foreground">
              {formatDate(p.publishedAt)} · {p.readingMinutes} min read
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}
