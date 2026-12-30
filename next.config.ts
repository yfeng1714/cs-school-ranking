import type { NextConfig } from "next";

const config: NextConfig = {
  // PGlite 只在本地没有 DATABASE_URL 时用，不能打进 bundle。
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default config;
