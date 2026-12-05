/** @type {import('next').NextConfig} */
const nextConfig = {
  // One value per build: keeps the Vercel Data Cache from serving a previous deploy's backend data.
  env: { BUILD_STAMP: String(Date.now()) },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'opengraph.githubassets.com',
      },
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
      },
    ],
  },
};

module.exports = nextConfig;
