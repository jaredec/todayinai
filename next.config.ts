import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false,
  async redirects() {
    return [
      { source: "/1", destination: "/", permanent: false },
      { source: "/1/day/:date", destination: "/day/:date", permanent: false },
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
