import type { NextConfig } from "next";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

const config: NextConfig = {
  // Matches the existing WordPress URLs (/about/, /services/...) so rankings carry over
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ["@siam/shared"],
  images: { formats: ["image/avif", "image/webp"] },

  async rewrites() {
    return [
      // Browser calls to /api go through the web origin, so the admin cookie is first-party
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
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default config;
