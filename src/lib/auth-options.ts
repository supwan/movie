import type { BetterAuthOptions } from "better-auth";
import { username } from "better-auth/plugins";

// Shared by the runtime auth instance and the Better Auth CLI (schema generation).
export const usernamePlugin = () =>
  username({
    minUsernameLength: 3,
    maxUsernameLength: 24,
  });

export const baseAuthOptions = {
  appName: "Reelog",
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
  },
} satisfies Partial<BetterAuthOptions>;
