import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { getDb, getEnv } from "@/db";
import * as schema from "@/db/schema";
import { baseAuthOptions, usernamePlugin } from "./auth-options";

// D1 is a per-request binding on Workers, so the auth instance is built per request.
export const getAuth = cache(async () => {
  const [env, db] = await Promise.all([getEnv(), getDb()]);
  return betterAuth({
    ...baseAuthOptions,
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    trustedOrigins: localOrigins(env.BETTER_AUTH_URL),
    database: drizzleAdapter(db, { provider: "sqlite", schema }),
    // nextCookies must stay last so cookies set inside server actions reach the browser.
    plugins: [usernamePlugin(), nextCookies()],
  });
});

/** Locally, trust both `next dev` (3000) and `wrangler dev` preview (8787). */
function localOrigins(baseURL: string) {
  const { hostname } = new URL(baseURL);
  return hostname === "localhost" || hostname === "127.0.0.1"
    ? ["http://localhost:3000", "http://localhost:8787"]
    : [];
}

export const getSession = cache(async () => {
  const auth = await getAuth();
  return auth.api.getSession({ headers: await headers() });
});

export async function getCurrentUser() {
  return (await getSession())?.user ?? null;
}
