import type { NextConfig } from "next";

const imageRuntimeFiles = [
  "./node_modules/sharp/**/*",
  "./node_modules/@img/**/*",
];

const nextConfig: NextConfig = {
  // Sharp loads platform-specific native files dynamically. Keep these in the
  // admin function bundles, including Server Actions submitted from login.
  outputFileTracingIncludes: {
    "/admin": imageRuntimeFiles,
    "/admin/**": imageRuntimeFiles,
  },
  images: {
    remotePatterns: process.env.NEXT_PUBLIC_SUPABASE_URL
      ? [{
          protocol: "https",
          hostname: new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname,
          pathname: "/storage/v1/object/public/product-images/**",
          search: "",
        }]
      : [],
  },
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
