import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const path = req.nextUrl.pathname;
  const isProtected = path === "/account" || path.startsWith("/account/") ||
                      path === "/admin" || path.startsWith("/admin/");
  if (!isProtected) return;

  if (!req.auth) {
    const url = new URL("/signin", req.url);
    url.searchParams.set("callbackUrl", path);
    return NextResponse.redirect(url);
  }

  if (path === "/admin" || path.startsWith("/admin/")) {
    const role = (req.auth.user as { role?: string } | undefined)?.role;
    if (role !== "admin") {
      return NextResponse.redirect(new URL("/account", req.url));
    }
  }
});

export const config = {
  // Skip Next internals + static files; middleware decides protection inside.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images|fonts|api/auth).*)"],
};
