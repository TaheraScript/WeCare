import type { NextConfig } from "next";

import { env } from "./src/lib/env";

const apiBase = env.apiUrl.trim().replace(/\/+$/, "");

if (!apiBase) {
  throw new Error(
    "NEXT_PUBLIC_API_URL is required. Set it in .env.local or in the Vercel project environment."
  );
}

try {
  new URL(apiBase);
} catch {
  throw new Error(
    "NEXT_PUBLIC_API_URL must be a valid absolute URL, such as https://we-care-server-murex.vercel.app/api."
  );
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  typedRoutes: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [
      {
        source: "/api/auth/:path*",
        destination: `${apiBase}/auth/:path*`,
      },
    ];
  },
};

export default nextConfig;
