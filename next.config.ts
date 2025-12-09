import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  // IMPORTANT: Change this to your repository name if it is not "PPTX-OCR"
  basePath: '/PPTX-OCR',
  assetPrefix: '/PPTX-OCR/',
};

export default nextConfig;
