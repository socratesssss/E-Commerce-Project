import type { NextConfig } from "next";

// Helper function to extract hostname from URL
const getHostnameFromUrl = (url: string | undefined): string => {
  if (!url) return '';
  
  try {
    const parsedUrl = new URL(url);
    return parsedUrl.hostname;
  } catch {
    // Fallback: remove protocol and get first part
    return url.replace(/https?:\/\//, '').split('/')[0];
  }
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || '';
const backendHostname = getHostnameFromUrl(apiBaseUrl) || 'e-commerce-backend-rul6.onrender.com';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: backendHostname,
        port: '',
        pathname: '/uploads/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '5000',
        pathname: '/uploads/**',
      },
    ],
    minimumCacheTTL: 60,
    formats: ['image/webp'], 
  },
};

export default nextConfig;