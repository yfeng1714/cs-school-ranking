import { createHmac, randomUUID } from "node:crypto";

import { cookies, headers } from "next/headers";

const COOKIE = "visitor";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** 匿名访客：浏览器里一个随机编号，没有账号。 */
export async function getVisitor(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(COOKIE)?.value;
  if (existing && UUID.test(existing)) return existing;

  const visitor = randomUUID();
  jar.set(COOKIE, visitor, {
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  return visitor;
}

/** 不存 IP 原文，只存每天换一次的散列，用来限制同一网络的票数。返回今天和昨天的，认不出网络时是空的。 */
export async function getIpKeys(): Promise<string[]> {
  // x-real-ip 由 Vercel 写入，访客伪造不了。换托管平台时要重新确认这一点。
  const ip = (await headers()).get("x-real-ip");
  // 直接拿数据库连接串当密钥：只有服务器知道，也省得多配一个变量。
  const secret = process.env.DATABASE_URL;
  if (!ip || !secret) return [];
  return [0, 1].map((daysAgo) => {
    const day = new Date(Date.now() - daysAgo * 86_400_000).toISOString().slice(0, 10);
    return createHmac("sha256", secret).update(`${day}|${ip}`).digest("base64url");
  });
}
