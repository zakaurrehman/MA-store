"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function ProductGallery({
  images,
  productName,
}: {
  images: { url: string; alt: string | null }[];
  productName: string;
}) {
  const [active, setActive] = useState(0);
  const safeImages = images.length > 0 ? images : [{ url: "", alt: productName }];

  return (
    <div className="grid gap-4 md:grid-cols-[100px_1fr]">
      <div className="order-2 flex gap-2 overflow-x-auto md:order-1 md:flex-col md:overflow-y-auto">
        {safeImages.map((img, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            className={cn(
              "relative aspect-square w-20 shrink-0 overflow-hidden rounded-md border-2 transition-colors md:w-full",
              i === active ? "border-foreground" : "border-transparent hover:border-border",
            )}
            aria-label={`Show image ${i + 1}`}
          >
            {img.url ? (
              <Image src={img.url} alt={img.alt ?? productName} fill className="object-cover" sizes="100px" />
            ) : null}
          </button>
        ))}
      </div>
      <div className="relative order-1 aspect-[3/4] overflow-hidden rounded-lg bg-secondary md:order-2">
        {safeImages[active].url ? (
          <Image
            src={safeImages[active].url}
            alt={safeImages[active].alt ?? productName}
            fill
            priority
            className="object-cover"
            sizes="(min-width: 768px) 600px, 100vw"
          />
        ) : null}
      </div>
    </div>
  );
}
