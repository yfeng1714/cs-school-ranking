import { readFile } from "node:fs/promises";
import path from "node:path";

export interface Db {
  query<T>(sql: string, params?: unknown[]): Promise<T[]>;
}

async function connect(): Promise<Db> {
  if (process.env.DATABASE_URL) {
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
    // 数据库休眠时会断开闲置连接，不接住这个事件进程会崩。
    pool.on("error", (error) => console.error("数据库闲置连接断开", error.message));
    return {
      query: async <T>(sql: string, params: unknown[] = []) =>
        (await pool.query(sql, params)).rows as T[],
    };
  }
  if (process.env.VERCEL) throw new Error("线上必须设置 DATABASE_URL");

  const { PGlite } = await import("@electric-sql/pglite");
  const root = process.cwd();
  const local = await PGlite.create(path.join(root, ".data"));
  await local.exec(await readFile(path.join(root, "schema.sql"), "utf8"));
  return {
    query: async <T>(sql: string, params: unknown[] = []) =>
      (await local.query<T>(sql, params)).rows,
  };
}

// 挂在 globalThis 上，开发时热更新不会重复打开同一个本地库。
const store = globalThis as unknown as { db?: Promise<Db> };

export function getDb(): Promise<Db> {
  store.db ??= connect().catch((error: unknown) => {
    store.db = undefined;
    throw error;
  });
  return store.db;
}
