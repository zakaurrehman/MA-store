export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  publishedAt: string; // ISO date
  readingMinutes: number;
  coverImage: string;
  body: string; // markdown-ish plain text — split on \n\n for paragraphs
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "how-to-choose-the-right-tracksuit",
    title: "How to choose the right tracksuit for your sport",
    excerpt:
      "Different sports demand different things from your tracksuit. Here's a quick guide to picking the right fit, fabric, and feature set.",
    author: "The SportsStore team",
    publishedAt: "2026-05-12",
    readingMinutes: 4,
    coverImage: "/images/products/blog-01.jpg",
    body: `Picking the right tracksuit isn't just about how it looks — it's about how it performs for the activity you're actually doing.

If you're a runner, you want lightweight, moisture-wicking fabric and reflective trims for low-light runs. Look for tapered cuffs that don't catch on your shoes and side zips that let you pull the pant over running shoes without sitting down.

For gym training, slightly heavier knits hold their shape through deadlifts and squats. A four-way stretch fabric matters more than ultralight weight — you want range of motion, not just air flow. Pockets with zips keep your phone and keys safe between sets.

For lounging and casual wear, comfort is the only metric. Brushed-back fleece feels great. Drawstring waist beats elastic when you want it to look more intentional. And a relaxed fit through the thigh travels better than a slim cut.

When in doubt: try the size up. Tracksuits should drape, not cling. The exception is studio wear — yoga, pilates, dance — where a fitted set lets you see your form.`,
  },
  {
    slug: "how-we-source-fabric",
    title: "Where we source our fabric — and why it matters",
    excerpt:
      "Cheap fabric is everywhere. We wanted to do something different. A look behind the scenes at how we choose the materials in every piece we make.",
    author: "The SportsStore team",
    publishedAt: "2026-04-28",
    readingMinutes: 6,
    coverImage: "/images/products/blog-02.jpg",
    body: `When we set out to build this brand, we knew one thing: we weren't going to win by going cheap. The tracksuit market has been racing to the bottom on fabric quality for years.

We work directly with two mills — one in Portugal for our cotton-poly fleece, one in Turkey for our technical performance knits. Both are family-owned, both have been making athletic fabrics for at least two decades, and both let us spec the exact yarn count, knit construction, and finishing process.

Why does this matter to you? Because the fabric is 80% of a tracksuit. Stitch a poor fabric on the best pattern in the world and you get a garment that pills after three washes, loses its shape, and ends up in landfill within a year.

We test every fabric run for shrinkage, pilling resistance, colorfastness, and pH balance before it goes into production. The mills know we won't accept compromises on these metrics — and that lets us put a quality guarantee behind everything we sell.

This costs more. It's why our entry-level tracksuit is $50 instead of $25. But we believe that's the honest price for clothes that last.`,
  },
  {
    slug: "care-guide-make-it-last",
    title: "Care guide: make your tracksuit last longer",
    excerpt:
      "A few small habits add years to the lifespan of your gear. Here's exactly how we wash, dry, and store ours.",
    author: "The SportsStore team",
    publishedAt: "2026-04-14",
    readingMinutes: 3,
    coverImage: "/images/products/blog-03.jpg",
    body: `The single biggest factor in how long your tracksuit lasts is how you wash it. A few simple habits:

Wash in cold water, inside out. Cold water saves the elastic in the waistband and cuffs and stops colors from bleeding. Turning inside out protects the printed graphics and the outer face of the fabric from abrasion.

Skip the fabric softener. It coats the fibers and reduces the moisture-wicking performance of technical fabrics. For fleece, it eventually mats the brushed inside, killing the soft hand-feel that made you buy the piece in the first place.

Air-dry whenever possible. Tumble drying — even on low — shortens the lifespan of any garment with elastic. If you must tumble dry, use the lowest heat setting and pull the pieces out a touch damp; they'll finish drying on a hanger in under an hour.

Don't iron printed graphics. Steam from a distance instead.

Fold knit tracksuits, don't hang them. Hanging pulls the shoulders out of shape over time.

Do all this and an $80 tracksuit lasts five years. Skip it and you're back shopping within twelve months.`,
  },
];

export function getPostBySlug(slug: string) {
  return BLOG_POSTS.find((p) => p.slug === slug) ?? null;
}
