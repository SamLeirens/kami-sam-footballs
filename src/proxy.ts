import { NextResponse, type NextRequest } from "next/server";
import { isValidSession, SESSION_COOKIE } from "@/lib/session";

// Open to everyone. These pages must load data via the public loaders (no ratings).
// Their server actions still check the admin session themselves.
const PUBLIC_PATHS = [/^\/stats$/, /^\/matches$/, /^\/matches\/\d+$/];

export async function proxy(request: NextRequest) {
  if (PUBLIC_PATHS.some((re) => re.test(request.nextUrl.pathname))) return NextResponse.next();
  if (await isValidSession(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();
  const url = new URL("/login", request.url);
  return NextResponse.redirect(url);
}

export const config = {
  // everything except login, public match pages (/m/...), Next internals and static files
  matcher: ["/((?!login|m/|_next/static|_next/image|favicon.ico|.*\\.(?:png|svg|ico|webmanifest)$).*)"],
};
