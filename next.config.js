/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep missing artwork routes from streaming a 200 response to search crawlers.
  htmlLimitedBots: /[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight|Googlebot/i,
  images: {
    loader: 'custom',
    loaderFile: './src/lib/next-image-loader.ts',
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.shopify.com',
      },
      {
        protocol: 'https',
        hostname: '*.public.blob.vercel-storage.com',
      },
      {
        protocol: 'https',
        hostname: 'assets.yiiart.com',
      },
      {
        protocol: 'https',
        hostname: 'art-media.yiiart.com',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
      // Static assets — cache aggressively at CDN edge
      {
        source: '/_next/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      // Images and fonts
      {
        source: '/(.*\.(?:jpg|jpeg|png|webp|avif|svg|ico|woff2?|ttf|eot))',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800, must-revalidate',
          },
        ],
      },
      // Content-Security-Policy
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://www.googletagmanager.com https://static.cloudflareinsights.com https://connect.facebook.net https://s.pinimg.com https://analytics.tiktok.com https://www.paypal.com https://js.stripe.com https://*.vercel-insights.com https://*.vercel.live",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "img-src 'self' data: https://assets.yiiart.com https://art-media.yiiart.com https://cdn.sanity.io https://images.unsplash.com https://picsum.photos https://res.cloudinary.com https://*.public.blob.vercel-storage.com https://www.googletagmanager.com https://*.google-analytics.com",
              "media-src 'self' blob: https://assets.yiiart.com https://art-media.yiiart.com",
              "font-src 'self' https://fonts.gstatic.com",
              "connect-src 'self' https://*.sanity.io https://api.stripe.com https://www.paypal.com https://*.supabase.co https://www.google-analytics.com https://www.facebook.com https://ct.pinterest.com https://analytics.tiktok.com https://*.vercel-insights.com",
              "frame-src 'self' https://www.google.com https://www.paypal.com https://js.stripe.com https://www.youtube.com",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self' https://www.paypal.com https://checkout.stripe.com",
            ].join('; '),
          },
        ],
      },
    ]
  },
  async redirects() {
    return [
      // Retired public URLs found in Search Console. Keep unknown URLs as 404s.
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/artworks.html', destination: '/artworks', permanent: true },
      { source: '/artists.html', destination: '/artists', permanent: true },
      {
        source: '/collections/textured-wall-artEntryway',
        destination: '/collections/textured-wall-art',
        permanent: true,
      },
      {
        // Ownership verification must be served on the requested apex hostname.
        source: '/:path((?!openai-business-profile-90d8ff5ed29abfd86af8af6fa74d26d1b35dea626a80a5b8c33a449ee09a2b69\\.html$).*)',
        has: [
          {
            type: 'host',
            value: 'yiiart.com',
          },
        ],
        destination: 'https://www.yiiart.com/:path*',
        permanent: true,
      },
    ]
  },
}

module.exports = nextConfig
