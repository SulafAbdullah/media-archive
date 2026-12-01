import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Old profile URLs (/u/name) now live at /name, GitHub-style.
  async redirects() {
    return [{ source: "/u/:username", destination: "/:username", permanent: true }];
  },
  images: {
    // Cover images uploaded to Supabase Storage
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  experimental: {
    serverActions: {
      // Cover uploads go through a Server Action (max 5 MB image + form fields)
      bodySizeLimit: "6mb",
    },
  },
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
