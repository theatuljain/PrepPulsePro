import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Hides the round N button on localhost. Errors are still shown.
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  // Old addresses from before each exam category had its own section.
  redirects: async () => [
    { source: "/ssc/:exam/:rest*", destination: "/exams/ssc?exam=:exam", permanent: false },
    { source: "/favicon.ico", destination: "/icon.png", permanent: false },
    { source: "/ssc", destination: "/exams/ssc", permanent: false },
    { source: "/exams/railways", destination: "/exams/railway", permanent: false },
  ],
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
