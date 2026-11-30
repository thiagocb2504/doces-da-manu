import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // No GitHub Pages o site fica em usuario.github.io/<repositório>/ (definido no workflow de publicação)
  ...(process.env.NEXT_PUBLIC_BASE_PATH ? { basePath: process.env.NEXT_PUBLIC_BASE_PATH } : {}),
  images: { unoptimized: true },
  trailingSlash: true,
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
