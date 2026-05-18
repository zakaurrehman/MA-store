import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // TODO: re-enable once eslint-config-next flat-config import path is resolved
  // (Next 15.5 expects core-web-vitals.js paths that conflict with our pinned 15.1.x config).
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.public.blob.vercel-storage.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
};

export default nextConfig;
