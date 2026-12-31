import { checkBotId } from "botid/server";

import { getDb } from "@/lib/db";
import { getIpKey, getVisitor } from "@/lib/visitor";
import { castVote, nextBallot, type Choice } from "@/lib/voting";

const CHOICES: readonly unknown[] = ["left", "right", "skip"];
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

  // 挡在数据库前面：脚本换着 IP 刷时，既不进榜单，也不占存储。本地开发一律放行。
  const { isBot } = await checkBotId();
  if (isBot) return Response.json({ error: "bot" }, { status: 403 });

  const [db, visitor] = await Promise.all([getDb(), getVisitor()]);
  if (ballotId === undefined) {
    return Response.json({ result: null, next: await nextBallot(db, visitor) });
  }
  if (typeof ballotId !== "string" || !UUID.test(ballotId) || !CHOICES.includes(choice)) {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }

  const result = await castVote(db, {
    ballotId,
    choice: choice as Choice,
    ipKey: await getIpKey(),
    visitor,
  });
  // result 为 null 多半是在另一个标签页投过了，直接给下一组。
  return Response.json({ result, next: await nextBallot(db, visitor) });
}
