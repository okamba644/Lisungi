import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Site entièrement statique : le dossier `out` peut être posé sur
  // n'importe quel hébergement, y compris à côté d'une API PHP.
  output: "export",
  // Vide en temps normal. Vaut « /Lisungi » pour la version GitHub Pages.
  basePath: process.env.NEXT_PUBLIC_DOSSIER || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  // Active Tailwind CSS.
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"] } },
  },
};

export default nextConfig;
