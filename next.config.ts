import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      ...["/archive", "/days", "/leaderboard", "/models", "/breakthroughs", "/singularity", "/index"].map((source) => ({
        source,
        destination: "/",
        permanent: false,
      })),
      {
        source: "/:path*",
        has: [{ type: "host", value: "(www\\.)?whataididtoday\\.com" }],
        destination: "https://todayinai.org/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
