import type { NextConfig } from "next";

// Baseline security headers on every response. A full Content-Security-
// Policy is deliberately left out for now — the inline theme-init script
// in app/layout.tsx and the Google OAuth redirect flow would need a
// nonce-based CSP to keep working, which is worth doing carefully as a
// follow-up rather than risking breaking login here.
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // recharts re-exports hundreds of modules; only bundle the ones used.
  experimental: {
    optimizePackageImports: ["recharts"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // The bKash QR never changes in place — let browsers and the CDN
        // keep it for a week instead of re-validating it on every visit.
        source: "/bkash-qr.png",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default nextConfig;
