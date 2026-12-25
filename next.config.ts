import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Hides the round N button on localhost. Errors are still shown.
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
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
