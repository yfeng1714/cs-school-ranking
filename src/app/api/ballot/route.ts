import { checkBotId } from "botid/server";

import { getDb } from "@/lib/db";
import { getIpKeys, getVisitor } from "@/lib/visitor";
import { castVote, findPause, nextBallot, parseSpamRule, type Choice } from "@/lib/voting";

const CHOICES: readonly unknown[] = ["left", "right", "skip"];
const SPAM_RULE = parseSpamRule(process.env.SPAM_RULE);
/** 暂停中的访客和网络先记在内存里，脚本反复来问时不用再查数据库。 */
const PAUSE_MEMORY_MS = 10 * 60_000;
const pausedUntil = new Map<string, number>();
const UUID = /^[0-9a-f-]{36}$/;

/** 不带内容：取当前这一组。带 ballotId 和 choice：投票，并顺便拿到下一组。 */
export async function POST(request: Request): Promise<Response> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ error: "bad_request" }, { status: 415 });
  }
  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null) {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  const { ballotId, choice } = body as { ballotId?: unknown; choice?: unknown };

  const [ipKeys, visitor] = await Promise.all([getIpKeys(), getVisitor()]);
  if ([visitor, ...ipKeys].some((key) => (pausedUntil.get(key) ?? 0) > Date.now())) return paused();

  // 挡在数据库前面。本地开发一律放行。
  const { isBot } = await checkBotId();
  if (isBot) return Response.json({ error: "bot" }, { status: 403 });

  const db = await getDb();
  const pause = SPAM_RULE && (await findPause(db, { ipKeys, visitor }, SPAM_RULE));
  if (pause) {
    if (pausedUntil.size >= 5000) pausedUntil.clear();
    pausedUntil.set(pause, Date.now() + PAUSE_MEMORY_MS);
    return paused();
  }
  if (ballotId === undefined) {
    return Response.json({ result: null, next: await nextBallot(db, visitor) });
  }
  if (typeof ballotId !== "string" || !UUID.test(ballotId) || !CHOICES.includes(choice)) {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }

  const vote = { ballotId, choice: choice as Choice, ipKey: ipKeys[0] ?? null, visitor };
  const result = await castVote(db, vote, SPAM_RULE);
  // result 为 null 多半是在另一个标签页投过了，直接给下一组。
  return Response.json({ result, next: await nextBallot(db, visitor) });
}

const paused = () => Response.json({ error: "paused" }, { status: 429 });
