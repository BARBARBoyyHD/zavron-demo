import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  /* config options here. Cache Components/PPR stay off: OpenNext on Workers hangs on
     dynamic routes when cacheComponents is enabled (opennextjs-cloudflare #1464/#1518);
     our dynamic pages already force per-request rendering with connection(). */
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Gives `next dev` the wrangler bindings (local D1 as `DB`, .dev.vars) via getCloudflareContext.
initOpenNextCloudflareForDev();

export default nextConfig;
