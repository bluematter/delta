import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Keeps the dev badge out of screen recordings.
  devIndicators: false,
};

export default nextConfig;
