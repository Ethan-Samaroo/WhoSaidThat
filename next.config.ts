import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Lets devices on the local network use the development server at http://<name>.local:3000.
  allowedDevOrigins: ["*.local"],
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
