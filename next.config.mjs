/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "8081",
        pathname: "/backshop/**",
      },
    ],
  },
  // Allow opening the site through local network IPs (phone, VM, etc.)
  allowedDevOrigins: [
    "192.168.1.37",
    "192.168.1.39",
    "172.17.172.9", // ← آی‌پی جدیدی که خطا می‌داد
  ],
  experimental: {
    agentFeedback: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;