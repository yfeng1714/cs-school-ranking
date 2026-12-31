import { getDb } from "@/lib/db";
import { looksUnusual, parseAlertRule } from "@/lib/watch";

export const dynamic = "force-dynamic";

const ALERT_RULE = parseAlertRule(process.env.ALERT_RULE);

/** 给 .github/workflows/vote-check.yml 每小时看一次。结果缓存 5 分钟，频繁访问也不会一直查库。 */
export async function GET(): Promise<Response> {
  const db = await getDb();
  const unusual = ALERT_RULE ? await looksUnusual(db, ALERT_RULE) : false;
  return Response.json({ ok: !unusual }, { headers: { "Cache-Control": "public, s-maxage=300" } });
}
