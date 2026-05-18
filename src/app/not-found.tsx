import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">404</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight md:text-5xl">Page not found</h1>
      <p className="mt-4 max-w-md text-muted-foreground">
        The page you&rsquo;re looking for doesn&rsquo;t exist or has been moved.
      </p>
      <div className="mt-8 flex gap-3">
        <Button asChild><Link href="/">Back to home</Link></Button>
        <Button variant="outline" asChild><Link href="/shop">Shop all</Link></Button>
      </div>
    </div>
  );
}
