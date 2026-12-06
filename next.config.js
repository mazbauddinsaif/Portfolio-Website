/** @type {import('next').NextConfig} */
const nextConfig = {
  // A cold backend can take ~94 s per path; the default 60 s logs false "took more than 60 seconds" retries.
  staticPageGenerationTimeout: 120,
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
