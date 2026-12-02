import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Product forms upload photos through a Server Action (up to 12 photos × 5 MB).
    serverActions: { bodySizeLimit: "64mb" },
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
