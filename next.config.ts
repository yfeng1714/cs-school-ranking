import type { NextConfig } from "next";

const config: NextConfig = {
  // PGlite 只在本地没有 DATABASE_URL 时用，不能打进 bundle。
  serverExternalPackages: ["@electric-sql/pglite"],
  // 英文是默认语言，网址不带前缀；中文在 /zh 下。
  rewrites: async () => [
    { source: "/", destination: "/en" },
    { source: "/ranking", destination: "/en/ranking" },
    { source: "/about", destination: "/en/about" },
  ],
};

export default config;
