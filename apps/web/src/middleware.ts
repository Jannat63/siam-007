import { NextResponse, type NextRequest } from "next/server";

/** Old WordPress URLs with capital letters. The comparison is case-sensitive on purpose. */
const legacy: Record<string, string> = {
  "/Privacy-Policy": "/privacy-policy/",
  "/Privacy-Policy/": "/privacy-policy/",
  "/Cookie-Policy": "/cookie-policy/",
  "/Cookie-Policy/": "/cookie-policy/",
};

export function middleware(req: NextRequest) {
  const destination = legacy[req.nextUrl.pathname];
  if (destination) {
    return NextResponse.redirect(new URL(destination, req.url), 301);
  }
  return NextResponse.next();
}

// The matcher is case-sensitive, so only the capitalised legacy paths reach this middleware
export const config = {
  matcher: ["/Privacy-Policy/:path*", "/Cookie-Policy/:path*"],
};
