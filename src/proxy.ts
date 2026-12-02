import { NextResponse, type NextRequest } from "next/server";
import { isValidSession, SESSION_COOKIE } from "@/lib/session";

// Open to everyone. These pages must load data via the public loaders (no ratings).
// Their server actions still check the admin session themselves.
const PUBLIC_PATHS = [/^\/stats$/, /^\/matches$/, /^\/matches\/\d+$/];

export async function proxy(request: NextRequest) {
  if (PUBLIC_PATHS.some((re) => re.test(request.nextUrl.pathname))) return NextResponse.next();
  if (await isValidSession(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();
  // Guests land on the match history (with the nav); the admin logs in from its header.
  return NextResponse.redirect(new URL("/matches", request.url));
}

export const config = {
  // everything except login, public match pages (/m/...), Next internals and static files
  matcher: ["/((?!login|m/|_next/static|_next/image|favicon.ico|.*\\.(?:png|svg|ico|webmanifest)$).*)"],
};
