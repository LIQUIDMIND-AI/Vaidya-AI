import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // The role picker and the old arena were merged into the persona experience under /sim.
  async redirects() {
    return [
      { source: "/demo", destination: "/sim", permanent: false },
      { source: "/arena", destination: "/sim/arena", permanent: false },
    ];
  },
};

export default nextConfig;
