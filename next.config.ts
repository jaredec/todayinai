import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false,
  async redirects() {
    return [
      ...["/1", "/1/:path*", "/day/:path*", "/archive", "/days", "/leaderboard", "/models", "/breakthroughs", "/singularity", "/index"].map((source) => ({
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
