// 给线上数据库建表，可以重复跑：pnpm db:setup
import { readFile } from "node:fs/promises";
import pg from "pg";

if (!process.env.DATABASE_URL) throw new Error("请先在 .env.local 里填 DATABASE_URL");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query(await readFile(new URL("../schema.sql", import.meta.url), "utf8"));
await client.end();
console.log("表已就绪");
