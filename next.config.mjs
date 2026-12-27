import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  // Only the container runs the standalone server. Local builds use next start.
  output: process.env.DOCKER_STANDALONE === '1' ? 'standalone' : undefined,

  // The image host rejects requests that send a localhost referrer.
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
    // Include 1x and 2x widths for the homepage portraits, logos and avatars.
    imageSizes: [32, 48, 64, 96, 128, 192, 256, 320, 384, 512],
    remotePatterns: [
      new URL('https://s3.greenhuang.com/docs/**'),
      new URL('https://s3.greenhuang.com/public/images/**'),
      new URL('https://s3.greenhuang.com/public/images/**?v=20261227'),
      new URL('https://i.imgur.com/X4arWge.jpg'),
    ],
  },
};

export default withMDX(config);
