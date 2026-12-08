import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

/** Only allow same-site relative paths as a post-auth destination. */
export function safeNext(next: string | string[] | undefined) {
  const value = Array.isArray(next) ? next[0] : next;
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export async function redirectIfSignedIn(next: string) {
  if (await getCurrentUser()) redirect(next);
}
