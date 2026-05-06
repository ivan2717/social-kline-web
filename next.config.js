/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 让构建时能拉取最新数据
  experimental: {
    // 允许从 CDN 拉数据
  },
};

module.exports = nextConfig;
