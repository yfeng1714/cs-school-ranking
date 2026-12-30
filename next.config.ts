import type { NextConfig } from "next";

const config: NextConfig = {
  // PGlite 只在本地没有 DATABASE_URL 时用，不能打进 bundle。
  serverExternalPackages: ["@electric-sql/pglite"],
  // 中文曾经在 /zh 下，发出去过的链接还能用。
  redirects: async () => [
    { source: "/zh/:path*", destination: "/:path*?lang=zh", permanent: false },
  ],
};

export default config;
