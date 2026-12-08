import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Cache Components are left off: OpenNext for Cloudflare doesn't fully support them yet.
const nextConfig: NextConfig = {
  images: {
    // TMDB serves pre-sized images; skip Next's optimizer (needs a Cloudflare Images binding).
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

// Exposes D1 and other bindings from wrangler.jsonc to `next dev`.
initOpenNextCloudflareForDev();
