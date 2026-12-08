// Only used by `npx auth generate` to emit the Drizzle schema for Better Auth's tables.
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { baseAuthOptions, usernamePlugin } from "./src/lib/auth-options";

export const auth = betterAuth({
  ...baseAuthOptions,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  database: drizzleAdapter({} as any, { provider: "sqlite" }),
  plugins: [usernamePlugin()],
});
