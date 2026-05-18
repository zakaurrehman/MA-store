"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";
import { createCheckoutSessionAction } from "@/app/cart/actions";

export function CheckoutButton({ className }: { className?: string }) {
  const [isPending, startTransition] = useTransition();

  function onCheckout() {
    startTransition(async () => {
      const result = await createCheckoutSessionAction();
      if (result.ok && result.url) {
        window.location.href = result.url;
      } else if (!result.ok) {
        alert(result.error ?? "Could not start checkout.");
      }
    });
  }

  return (
    <Button size="lg" className={className} disabled={isPending} onClick={onCheckout}>
      <Lock /> {isPending ? "Redirecting..." : "Checkout"}
    </Button>
  );
}
