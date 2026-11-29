import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Self-hosted fonts (src/design-system/theme/fonts.css): every file
        // name carries its content hash, so it can be cached forever, like
        // the `/_next/static/media` files `next/font` used to serve them from.
        source: '/fonts/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default nextConfig;
