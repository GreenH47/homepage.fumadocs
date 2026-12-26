import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  // Only the container runs the standalone server. Local builds use next start.
  output: process.env.DOCKER_STANDALONE === '1' ? 'standalone' : undefined,

  // The favicon host rejects requests that send a localhost referrer.
  async headers() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: '(?:localhost|127\\.0\\.0\\.1)' }],
        headers: [{ key: 'Referrer-Policy', value: 'same-origin' }],
      },
    ];
  },

  images: {
    remotePatterns: [{ protocol: 'https', hostname: 's3.greenhuang.com', pathname: '/**' }],
  },
};

export default withMDX(config);
