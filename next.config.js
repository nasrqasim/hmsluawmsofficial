/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static file serving is handled automatically by the public folder in Vercel
  // No custom rewrites needed for standard structure

  // Configure static file serving
  trailingSlash: false,
};

module.exports = nextConfig;