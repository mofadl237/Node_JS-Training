import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
];

const SECURED_PATHS = [
  "/dashboard/:path*",
  "/:locale/dashboard/:path*",
  "/api/admin/:path*",
  "/api/session",
];

const nextConfig: NextConfig = {
  output: "standalone",
  skipTrailingSlashRedirect: true,

  experimental: {
    agentFeedback: true,
  },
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
  images: {
    loader: "custom",
    loaderFile: "./lib/imageLoader.ts",
  },
  async headers() {
    return SECURED_PATHS.map((source) => ({ source, headers: SECURITY_HEADERS }));
  },
};

export default createNextIntlPlugin()(nextConfig);
