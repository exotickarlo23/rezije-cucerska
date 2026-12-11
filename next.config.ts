import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PDF-ovi računa kao rezerva ako GitHub nije dostupan
  outputFileTracingIncludes: { "/api/racun/[file]": ["./data/racuni/**"] },
};

export default nextConfig;
