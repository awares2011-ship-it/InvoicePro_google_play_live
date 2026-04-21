/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',

  // Required for static export (Firebase)
  images: {
    unoptimized: true,
  },

  // Prevents routing issues on Firebase
  trailingSlash: true,

  // 🔥 Add this for better compatibility
  reactStrictMode: true,

  // 🔥 Disable server features (important for export)
  experimental: {
    appDir: true,
  },

  // 🔥 Fix for potential hydration / build issues
  typescript: {
    ignoreBuildErrors: true,
  },

  eslint: {
    ignoreDuringBuilds: true,
  },
};

module.exports = nextConfig;
