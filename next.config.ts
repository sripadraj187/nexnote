import type { NextConfig } from "next";
import { config as loadEnv } from "dotenv";
import { resolve } from "node:path";

// Load the custom file on the server; never add its key to nextConfig.env.
loadEnv({ path: resolve(process.cwd(), ".envgroq"), quiet: true });

const nextConfig: NextConfig = {
  // Optimize production images
  images: {
    formats: ["image/webp"],
  },
  // External packages that should not be bundled client-side
  serverExternalPackages: ["@anthropic-ai/sdk"],
  outputFileTracingExcludes: {
    "/**": ["./.nexnote-data/**/*"],
  },
};

export default nextConfig;
