import { resolve } from 'node:path';
import { config as loadEnv } from 'dotenv';
import type { NextConfig } from 'next';

// Единственный .env лежит в корне монорепозитория, а Next.js читает только
// свою папку — подключаем его явно и до чтения process.env ниже.
loadEnv({
  path: [resolve(process.cwd(), '.env'), resolve(process.cwd(), '../../.env')],
  quiet: true,
});

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // standalone-сборка кладёт в образ только реально нужные файлы node_modules
  output: 'standalone',
  outputFileTracingRoot: resolve(process.cwd(), '../..'),
  poweredByHeader: false,

  images: {
    formats: ['image/avif', 'image/webp'],
  },

  // Satori читает TTF с диска, а трассировщик не видит этой зависимости сам —
  // без явного указания шрифты не попадут в standalone-сборку, и OG-картинка
  // соберётся без кириллицы.
  outputFileTracingIncludes: {
    '/[locale]/opengraph-image': ['./src/assets/fonts/**'],
    '/icon': ['./src/assets/fonts/**'],
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // Визитка ничего из этого не использует — закрываем заранее.
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
