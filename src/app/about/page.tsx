import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Truck, RotateCcw, Shield, Award } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description: "Premium tracksuits and sportswear for performance and daily wear.",
};

const values = [
  {
    icon: Award,
    title: "Quality first",
    body: "Every piece is built from fabrics we'd wear ourselves. We don't ship anything we wouldn't.",
  },
  {
    icon: Truck,
    title: "Honest shipping",
    body: "Free shipping over $100, flat rate everywhere else. No surprise fees at checkout.",
  },
  {
    icon: RotateCcw,
    title: "Real returns",
    body: "30-day returns on anything, for any reason. The fit didn't work? Send it back.",
  },
  {
    icon: Shield,
    title: "Secure by default",
    body: "Stripe-powered checkout. We never store your card details.",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative h-[60vh] min-h-[400px] w-full overflow-hidden">
        <Image
          src="/images/products/banner-04.jpg"
          alt=""
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="container relative mx-auto flex h-full items-center px-4">
          <div className="max-w-2xl text-white">
            <p className="mb-3 text-sm font-medium uppercase tracking-widest text-white/80">About us</p>
            <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-6xl">
              Made for movement. Built to last.
            </h1>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="container mx-auto max-w-3xl px-4 py-20">
        <div className="prose prose-zinc max-w-none">
          <h2 className="text-3xl font-bold tracking-tight">Our story</h2>
          <p className="mt-6 text-lg leading-relaxed text-foreground/80">
            SportsStore started with a simple frustration: too many tracksuits looked great on the rack
            and fell apart after a few washes. We wanted gear that performs in the gym, looks sharp on
            the street, and lasts longer than a season.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-foreground/80">
            So we built it. Every piece in our line — from the Performance Tracksuit to the Weekend
            Hoodie — is designed for the way real people move, work, and wear their clothes day after
            day. No gimmicks, no inflated price tags, no fast-fashion shortcuts.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="border-y bg-secondary/30">
        <div className="container mx-auto px-4 py-20">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => {
              const Icon = v.icon;
              return (
                <div key={v.title}>
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-foreground text-background">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">{v.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{v.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Ready to find your fit?</h2>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          Browse the full range and discover the tracksuit you&rsquo;ll actually want to wear.
        </p>
        <Button size="lg" className="mt-6" asChild>
          <Link href="/shop">Shop the collection</Link>
        </Button>
      </section>
    </>
  );
}
