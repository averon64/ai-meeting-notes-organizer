import type { NextConfig } from "next";

// The package.json scripts pass --webpack: Next.js 16.5's default bundler,
// Turbopack, crashed on Windows + Node.js 24 whenever Tailwind ran inside it.
// Tailwind is wired through postcss.config.mjs, which works with both bundlers,
// so switching back to Turbopack only means dropping the --webpack flags.
const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
