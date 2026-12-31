import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next 15.5's devtools indicator injects segment-explorer-node.js into the
  // RSC client manifest and can break Fast Refresh with manifest/chunk errors.
  devIndicators: false,
  async headers() {
    const corsHeaders = [
      { key: "Access-Control-Allow-Origin", value: "*" },
      { key: "Access-Control-Allow-Methods", value: "GET, OPTIONS" },
      { key: "Access-Control-Allow-Headers", value: "Content-Type, Authorization" },
    ];
    return [
      { source: "/agent-manifest.json", headers: corsHeaders },
      { source: "/.well-known/:path*", headers: corsHeaders },
    ];
  },
};

export default nextConfig;
