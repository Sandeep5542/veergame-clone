/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true, remotePatterns: [{ protocol: 'https', hostname: '**' }] },
  experimental: { serverActions: { allowedOrigins: ['localhost:3000', '*.pages.dev', '*.cloudflare.dev'] } },
};
module.exports = nextConfig;
