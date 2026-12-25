import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["@napi-rs/canvas"],
  // lib/pdfCover.ts loads pdf.js as it is, and pdf.js opens the rest by name.
  outputFileTracingIncludes: {
    "/api/files/cover": [
      "./node_modules/pdfjs-dist/package.json",
      "./node_modules/pdfjs-dist/legacy/build/{pdf,pdf.worker}.mjs",
      "./node_modules/pdfjs-dist/{standard_fonts,cmaps,wasm,iccs}/**",
    ],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.githubusercontent.com" },
      { protocol: "https", hostname: "mvp.microsoft.com" },
      { protocol: "https", hostname: "**.public.blob.vercel-storage.com" },
    ],
  },
  // French lives at the root, English under /en. Both are served by app/[lang].
  async redirects() {
    return [
      { source: "/fr", destination: "/", permanent: true },
      { source: "/fr/:path*", destination: "/:path*", permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/fr" }],
      afterFiles: [
        {
          source: "/:first((?!(?:en|fr|admin|api|_next)(?:/|$))[^/]+)/:rest*",
          destination: "/fr/:first/:rest*",
        },
      ],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: "/wax/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }],
      },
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

export default nextConfig;
