import type { Metadata } from "next";
import Link from "next/link";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Checkout cancelled" };

export default function CancelPage() {
  return (
    <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <XCircle className="mb-4 h-14 w-14 text-muted-foreground" />
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Checkout cancelled</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        No charge was made. Your cart is still saved — head back when you&rsquo;re ready.
      </p>
      <div className="mt-8 flex gap-3">
        <Button asChild><Link href="/cart">Back to cart</Link></Button>
        <Button variant="outline" asChild><Link href="/shop">Keep shopping</Link></Button>
      </div>
    </div>
  );
}
