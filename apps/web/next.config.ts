import { resolve } from "node:path";
import type { NextConfig } from "next";

const API_URL = process.env.API_URL ?? "http://localhost:4000";
const isProd = process.env.NODE_ENV === "production";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

/**
 * Content Security Policy. Next.js adds inline scripts for hydration, so scripts allow
 * 'unsafe-inline' (a per-request nonce would make every page dynamic and uncacheable).
 * The policy still blocks plugins, framing, form posts to other sites, and every script,
 * image and connection host that is not listed.
 */
function contentSecurityPolicy(): string {
  const analytics = GA_ID
    ? {
        script: " https://www.googletagmanager.com",
        img: " https://www.google-analytics.com https://*.google-analytics.com https://www.googletagmanager.com",
        connect: " https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
      }
    : { script: "", img: "", connect: "" };
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${analytics.script}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob:${analytics.img}`,
    "font-src 'self' data:",
    `connect-src 'self'${analytics.connect}`,
    "frame-src 'none'",
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

const config: NextConfig = {
  // Matches the existing WordPress URLs (/about/, /services/...) so rankings carry over
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ["@siam/shared"],
  images: { formats: ["image/avif", "image/webp"] },

  // Small self-contained server for the Docker image. The monorepo root is needed so the
  // shared package is traced into the output.
  output: "standalone",
  outputFileTracingRoot: resolve(__dirname, "../.."),

  async rewrites() {
    return [
      // Browser calls to /api go through the web origin, so the admin cookie is first-party.
      // In production the reverse proxy sends these straight to the API, so this only matters for
      // local development and for setups without a proxy.
      // NOTE: Next.js fixes these destinations when it BUILDS, so API_URL must be set at build time too.
      { source: "/api/:path*", destination: `${API_URL}/api/:path*` },
      { source: "/uploads/:path*", destination: `${API_URL}/uploads/:path*` },
    ];
  },

  async redirects() {
    return [
      {
        source: "/why-your-website-is-not-ranking-on-google-a-complete-seo-diagnosis-framework",
        destination: "/blog/why-your-website-is-not-ranking-on-google-a-complete-seo-diagnosis-framework/",
        permanent: true,
      },
      // Capitalised legacy URLs (/Privacy-Policy, /Cookie-Policy) are handled in src/middleware.ts.
      // Redirect sources here match case-insensitively, so they would loop onto the lowercase pages.
    ];
  },

  async headers() {
    const common = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    ];
    const production = [
      { key: "Content-Security-Policy", value: contentSecurityPolicy() },
      // Browsers ignore this over plain HTTP, so it is safe to send everywhere in production
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    ];
    return [
      { source: "/:path*", headers: isProd ? [...common, ...production] : common },
      // Never let a shared cache keep admin pages or API answers
      { source: "/admin/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
};

export default config;
