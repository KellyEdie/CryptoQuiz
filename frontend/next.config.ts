import type { NextConfig } from "next";

// Dynamically derive basePath/assetPrefix from env (set by CI for GitHub Pages)
const envBasePath = process.env.NEXT_BASE_PATH?.trim() || "";
const normalizedBasePath = envBasePath && envBasePath !== "/" ? envBasePath : ""; // expect '' or '/repo'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Enable static export for GitHub Pages
  output: "export",
  // Ensure paths work when hosted under a subpath
  basePath: normalizedBasePath || undefined,
  assetPrefix: normalizedBasePath ? `${normalizedBasePath}/` : undefined,
  images: { unoptimized: true },
  trailingSlash: true,
  experimental: {
    turbo: {
      rules: {},
    },
  },
};

export default nextConfig;


