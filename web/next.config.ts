import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 같은 와이파이의 폰에서 개발 서버를 열 때 HMR·자원 요청을 허용
  allowedDevOrigins: ["172.30.1.*", "192.168.*.*"],
  cacheComponents: true,
  partialPrefetching: true,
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
