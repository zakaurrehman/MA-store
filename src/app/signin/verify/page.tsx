import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Check your email" };

export default function VerifyPage() {
  return (
    <div className="container mx-auto flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <Mail className="mb-4 h-14 w-14 text-muted-foreground" />
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Check your email</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        We&rsquo;ve sent you a sign-in link. Click it to finish signing in.
      </p>
      <Button variant="outline" className="mt-8" asChild>
        <Link href="/">Back to home</Link>
      </Button>
    </div>
  );
}
