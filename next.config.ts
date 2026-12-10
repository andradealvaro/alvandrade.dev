import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@react-pdf/renderer"],
  experimental: {
    // Needed for a 404 page now that each language has its own root layout.
    globalNotFound: true,
  },
};

export default nextConfig;
