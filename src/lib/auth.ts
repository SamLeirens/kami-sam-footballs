import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isValidSession, SESSION_COOKIE } from "./session";

/** True when the request carries the admin session. Never redirects. */
export async function isAdmin() {
  const store = await cookies();
  return isValidSession(store.get(SESSION_COOKIE)?.value);
}

/** Call at the top of every server action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/login");
}
