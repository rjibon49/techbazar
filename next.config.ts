import type { NextConfig } from "next";

const securityHeaders = [
  {
    key: "X-DNS-Prefetch-Control",
    value: "off",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,

  poweredByHeader: false,

  cacheComponents: true,
  partialPrefetching: true,

  compress: true,

  images: {
  remotePatterns: [
    {
      protocol: "https",
      hostname: "techbazar.com.bd",
      pathname: "/wp-content/uploads/**",
    },
    {
      protocol: "https",
      hostname: "www.techbazar.com.bd",
      pathname: "/wp-content/uploads/**",
    },
    {
      protocol: "https",
      hostname: "i0.wp.com",
      pathname: "/techbazar.com.bd/wp-content/uploads/**",
    },
    {
      protocol: "https",
      hostname: "i1.wp.com",
      pathname: "/techbazar.com.bd/wp-content/uploads/**",
    },
    {
      protocol: "https",
      hostname: "i2.wp.com",
      pathname: "/techbazar.com.bd/wp-content/uploads/**",
    },
  ],

  formats: ["image/avif", "image/webp"],

  dangerouslyAllowSVG: false,
},

  async headers() {
    return [
      {
        source: "/:path*",

        headers: [
          ...securityHeaders,

          ...(process.env.APP_ENV !== "production" ||
          process.env.ENABLE_SEARCH_INDEXING !== "true"
            ? [
                {
                  key: "X-Robots-Tag",
                  value: "noindex, nofollow",
                },
              ]
            : []),
        ],
      },
    ];
  },
};

export default nextConfig;