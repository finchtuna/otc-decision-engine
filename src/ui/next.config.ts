import type { NextConfig } from "next";
import { resolve } from "path";

const engineRoot = resolve(__dirname, "../..");

const nextConfig: NextConfig = {
  outputFileTracingRoot: engineRoot,
  webpack: (config) => {
    // Allow importing from engine source outside src/ui
    config.resolve.symlinks = false;

    // Map path aliases for engine source
    config.resolve.alias = {
      ...config.resolve.alias,
      "@engine": resolve(engineRoot, "src/engine"),
      "@db": resolve(engineRoot, "src/db"),
      "@otc-types": resolve(engineRoot, "src/types"),
      "@api": resolve(engineRoot, "src/api"),
    };

    // Ensure .ts/.js extensions are resolved
    config.resolve.extensionAlias = {
      ".js": [".ts", ".js"],
    };

    return config;
  },
};

export default nextConfig;
