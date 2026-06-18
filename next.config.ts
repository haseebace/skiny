import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.37"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "thesvg.org",
      },
    ],
  },
}

export default nextConfig
