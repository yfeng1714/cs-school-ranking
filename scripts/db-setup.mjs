// 给线上数据库建表。每次 Vercel 构建都会跑，重复执行没有副作用。
import { readFile } from "node:fs/promises";
import pg from "pg";

if (!process.env.DATABASE_URL) throw new Error("没有 DATABASE_URL：先在 Vercel 的 Storage 里接上 Neon");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query(await readFile(new URL("../schema.sql", import.meta.url), "utf8"));
await client.end();
console.log("表已就绪");
