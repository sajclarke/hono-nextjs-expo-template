import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@app/shared"],
  experimental: {
    optimizePackageImports: ["chart.js", "leaflet"],
  },
};

export default nextConfig;
