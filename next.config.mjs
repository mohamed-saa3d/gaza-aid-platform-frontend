/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['192.168.1.6', '192.168.1.6:3000', 'localhost:3000'],
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination: 'https://gaza-aid-platform-backend-five.vercel.app/api/v1/:path*',
      },
    ];
  },
}

// Use the existing same-origin rewrite instead of the visitor's localhost on previews.
if (process.env.VERCEL_ENV === 'preview' && !process.env.NEXT_PUBLIC_API_URL) {
  nextConfig.env = { NEXT_PUBLIC_API_URL: '/api/v1' }
}

export default nextConfig
