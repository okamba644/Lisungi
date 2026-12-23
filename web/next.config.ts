import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Site entièrement statique : le dossier `out` peut être posé sur
  // n'importe quel hébergement, y compris à côté d'une API PHP.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // Active Tailwind CSS.
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"] } },
  },
};

export default nextConfig;
