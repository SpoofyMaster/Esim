import type { NextConfig } from "next";
// BLEUSIM_STATIC=1 (scripts/build-static.mjs) builds plain files for Hostinger into out/; deploy/hostinger/.htaccess
// does what proxy.ts does on a Node server. Without it, the normal server build.
const STATIC = process.env.BLEUSIM_STATIC === "1";
const config: NextConfig = {
  ...(STATIC ? { output: "export" as const, trailingSlash: true, images: { unoptimized: true } } : {}),
  transpilePackages: ["@bleusim/geospatial", "@bleusim/catalog", "@bleusim/design-tokens", "@bleusim/api-client"],
  reactStrictMode: true,
  poweredByHeader: false,
  ...(STATIC ? {} : { async headers() {
    return [{ source: "/earth/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  } }),
};
export default config;
