import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Case-study screenshots are huge PNGs; serve them as modern formats at display size.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  // Where the home page was while it was being made.
  async redirects() {
    return [{ source: "/home-lab", destination: "/", permanent: false }];
  },
  // Addresses of three words or more that nothing else answers. Everything else keeps the normal 404.
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [{ source: "/:key([a-z0-9]+(?:-[a-z0-9]+){2,})", destination: "/n/:key" }],
    };
  },
};

export default nextConfig;
