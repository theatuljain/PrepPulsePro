import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Hides the round N button on localhost. Errors are still shown.
  devIndicators: false,
  cacheComponents: true,
  // Pages in the browser also need to know if students can log in. The key itself stays on the server.
  env: { LOGIN_OPEN: process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? "1" : "" },
  // The question form of the admin panel can send several pictures.
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  partialPrefetching: true,
  // Old addresses from before each exam category had its own section.
  redirects: async () => [
    // The admin panel is at admin.preppulsepro.com, and the website at www.preppulsepro.com.
    { source: "/", has: [{ type: "host", value: "admin.preppulsepro.com" }], destination: "/admin", permanent: false },
    {
      source: "/admin/:path*",
      has: [{ type: "host", value: "www.preppulsepro.com" }],
      destination: "https://admin.preppulsepro.com/admin/:path*",
      permanent: false,
    },
    {
      source: "/:path((?!admin|_next|images|icon|favicon).+)",
      has: [{ type: "host", value: "admin.preppulsepro.com" }],
      destination: "https://www.preppulsepro.com/:path",
      permanent: false,
    },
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
