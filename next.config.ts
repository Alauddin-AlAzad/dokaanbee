import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    // Photos up to 5 MB are sent through server actions.
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
