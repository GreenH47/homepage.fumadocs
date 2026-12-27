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
    remotePatterns: [
      new URL('https://s3.greenhuang.com/docs/**'),
      new URL('https://assets.leetcode.com/uploads/**'),
      new URL('https://s3-lc-upload.s3.amazonaws.com/uploads/2018/07/17/question_11.jpg'),
      new URL('https://img-c.udemycdn.com/redactor/raw/practice_test_question/*.png'),
      new URL('https://i.imgur.com/X4arWge.jpg'),
    ],
  },
};

export default withMDX(config);
