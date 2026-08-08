const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  images: { unoptimized: true },
  // GitHub Pages project site: https://alibayern1369.github.io/panelshop/
  // For Vercel custom domain, set env NEXT_BASE_PATH="" or remove basePath.
  basePath: process.env.NEXT_BASE_PATH || '',
  outputFileTracingRoot: path.join(__dirname),
};

module.exports = nextConfig;
