import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone", // for the Docker image: .next/standalone/server.js with only the traced files
  cacheComponents: true,
  partialPrefetching: true,
  // proxy.ts serves / from /ru, so the client's guessed routes take /o-nas for lang "o-nas" and every prefetch 404s
  experimental: { optimisticRouting: false },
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
