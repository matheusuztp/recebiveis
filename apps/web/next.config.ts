import type { NextConfig } from 'next';

// A área logada é renderizada no cliente (token no navegador), então Cache Components /
// Partial Prefetching do template não trazem ganho aqui e foram desligados.
const nextConfig: NextConfig = {
  output: 'standalone',
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
