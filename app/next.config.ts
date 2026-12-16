import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  cacheHandlers: {
    default: require.resolve("./cache-handler.mjs")
  },
  serverExternalPackages: ["pino", "pino-opentelemetry-transport"],
  async rewrites() {
    if (process.env.NODE_ENV !== "development")
      return []

    return [
      {
        source: "/api/git-proxy/:path*",
        destination: "http://localhost:8000/:path*"
      }
    ]
  }
};

export default nextConfig;
