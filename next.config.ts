import type { NextConfig } from "next";

/** Allow next/image to optimise published CMS photos from the Supabase public bucket only. */
function supabasePublicImagePattern() {
  try {
    const host = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
    return host
      ? [
          {
            protocol: "https" as const,
            hostname: host,
            pathname: "/storage/v1/object/public/project-media-public/**",
          },
        ]
      : [];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: supabasePublicImagePattern(),
  },
  async headers() {
    return [
      {
        // Defence in depth: proxy.ts sets these too.
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
};

export default nextConfig;
