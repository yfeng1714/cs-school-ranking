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

/** 不存 IP 原文，只存每天换一次的散列，用来限制同一网络的票数。 */
export async function getIpKey(): Promise<string | null> {
  // x-real-ip 由 Vercel 写入，访客伪造不了。换托管平台时要重新确认这一点。
  const ip = (await headers()).get("x-real-ip");
  if (!ip) return null;
  const secret = process.env.IP_SECRET;
  if (!secret) {
    if (process.env.VERCEL) throw new Error("线上必须设置 IP_SECRET");
    return null;
  }
  const day = new Date().toISOString().slice(0, 10);
  return createHmac("sha256", secret).update(`${day}|${ip}`).digest("base64url");
}
