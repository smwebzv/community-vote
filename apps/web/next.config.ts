import path from "node:path";
import type { NextConfig } from "next";

/**
 * The monorepo root. The standalone build traces node_modules and the shared
 * package from here, so it lands in .next/standalone/apps/web/server.js;
 * Turbopack must resolve from the same root.
 */
const workspaceRoot = path.join(__dirname, "../..");

/**
 * Content-Security-Policy, in REPORT-ONLY mode: the browser lists what it would
 * block in its console but blocks nothing. Open the site (pricing/checkout,
 * login, voting), read the console, add any missing source here, and only then
 * rename the header below to "Content-Security-Policy" to enforce it.
 */
const apiOrigin = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_API_URL ?? "").origin;
  } catch {
    return "";
  }
})();

const csp = [
  "default-src 'self'",
  // Next injects inline scripts for hydration; Paddle and Google load remotely.
  // Paddle.js loads ProfitWell (Paddle-owned) on the pricing page.
  `script-src 'self' 'unsafe-inline' https://cdn.paddle.com https://*.paddle.com https://public.profitwell.com https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline' https://cdn.paddle.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${apiOrigin} https://*.paddle.com https://*.google-analytics.com https://*.googletagmanager.com https://*.doubleclick.net`.replace(/\s+/g, " "),
  "frame-src 'self' https://*.paddle.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy-Report-Only", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  },
];

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: workspaceRoot,
  turbopack: { root: workspaceRoot },
  // The share images (lib/og-image.tsx) read these fonts from disk at run
  // time, so the standalone build has to ship them. public/ is copied into
  // the image by the Dockerfile already.
  outputFileTracingIncludes: {
    "/**": ["./lib/og-fonts/*.woff"],
  },
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // /landing was the preview of the new home page; links to it land on /.
  async redirects() {
    return [{ source: "/landing", destination: "/", permanent: true }];
  },
};
export default nextConfig;