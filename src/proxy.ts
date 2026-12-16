import { NextResponse, type NextRequest } from "next/server";

/**
 * Optional: when ROOT_DOMAIN is set (for example dokanbee.com) and wildcard DNS points
 * *.dokanbee.com here, a shop opens at {slug}.dokanbee.com as well as dokanbee.com/s/{slug}.
 * Without ROOT_DOMAIN this does nothing.
 */
export function proxy(req: NextRequest) {
  const root = process.env.ROOT_DOMAIN?.toLowerCase();
  if (!root) return NextResponse.next();
  const host = (req.headers.get("host") ?? "").toLowerCase().split(":")[0];
  if (!host.endsWith(`.${root}`)) return NextResponse.next();
  const sub = host.slice(0, -(root.length + 1));
  if (!/^[a-z0-9-]{3,40}$/.test(sub) || sub === "www" || sub === "app") return NextResponse.next();

  const { pathname } = req.nextUrl;
  if (pathname === "/" || pathname.startsWith("/p/")) {
    const url = req.nextUrl.clone();
    url.pathname = `/s/${sub}${pathname === "/" ? "" : pathname}`;
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/p/:path*"],
};
