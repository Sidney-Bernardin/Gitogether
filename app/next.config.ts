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
  serverExternalPackages: ["pino", "pino-opentelemetry-transport"]
};

export default nextConfig;
