import { randomInt } from "node:crypto";

import type { Db } from "./db";
import { findSchool, schools, type School } from "./schools";

/** 每个访客 24 小时内能投多少组，跳过也算。 */
export const DAILY_LIMIT = 100;
/** 同一网络 24 小时内计入榜单的上限，跳过也算。留了几个人的量，因为室友会共用一个 IP。 */
export const IP_DAILY_LIMIT = 325;
/** 同一网络 24 小时内有这么多个访客像脚本，整个网络就暂停投票。只有一个时可能是误判，只停那一个人。 */
export const PAUSE_NETWORK_AT = 2;
/** 从发出一组到选定，短于这个秒数的不计入。 */
export const MIN_SECONDS = 0.5;

/** 整体看像脚本的访客：操作够多、跳过占比高，而且几乎没有慢下来想的时候。 */
export interface SpamRule {
  minActions: number;
  minSkipShare: number;
  slowSeconds: number;
  maxSlowShare: number;
}

/** 数值放在环境变量 SPAM_RULE 里，按上面的顺序用逗号隔开。没填就不启用，填错就报错。 */
export function parseSpamRule(value: string | undefined): SpamRule | null {
  if (!value) return null;
  const parts = value.split(",").map(Number);
  if (parts.length !== 4 || !parts.every((part) => part > 0)) throw new Error("SPAM_RULE 格式不对");
  const [minActions, minSkipShare, slowSeconds, maxSlowShare] = parts as [number, number, number, number];
  return { minActions, minSkipShare, slowSeconds, maxSlowShare };
}

export type Choice = "left" | "right" | "skip";

export interface Ballot {
  id: string;
  left: School;
  right: School;
  remaining: number;
}

export interface VoteResult {
  choice: Choice;
  counted: boolean;
  /** 这两所之间的全部有效票 */
  leftVotes: number;
  rightVotes: number;
}

export interface Standing {
  school: School;
  rank: number;
  score: number;
  wins: number;
  losses: number;
}

export interface HeadToHead {
  school: School;
  rank: number;
  wins: number;
  losses: number;
}

interface OpenRow {
  id: string;
  left_school: string;
  right_school: string;
}

export function randomPair(): [School, School] {
  const first = randomInt(schools.length);
  const offset = randomInt(1, schools.length);
  return [schools[first]!, schools[(first + offset) % schools.length]!];
}

/** 取访客当前这一组；没有就发新的。今天投完了返回 null。 */
export async function nextBallot(db: Db, visitor: string): Promise<Ballot | null> {
  const [usage] = await db.query<{ used: number }>(
    `select count(*)::int as used from ballot
     where visitor = $1 and voted_at > now() - interval '24 hours'`,
    [visitor],
  );
  const remaining = DAILY_LIMIT - (usage?.used ?? 0);
  if (remaining <= 0) return null;

  // 两轮：第一轮可能撞上已从名单里删掉的学校，清掉后重发。
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const [a, b] = randomPair();
    await db.query(
      `insert into ballot (visitor, left_school, right_school) values ($1, $2, $3)
       on conflict (visitor) where choice is null do nothing`,
      [visitor, a.slug, b.slug],
    );
    const [open] = await db.query<OpenRow>(
      `select id, left_school, right_school from ballot where visitor = $1 and choice is null`,
      [visitor],
    );
    if (!open) continue;
    const left = findSchool(open.left_school);
    const right = findSchool(open.right_school);
    if (left && right) return { id: open.id, left, right, remaining };
    await db.query(`delete from ballot where id = $1 and choice is null`, [open.id]);
  }
  throw new Error("没能发出新的对决");
}

/** 记一票。对决不存在、不属于这个访客或已经投过时返回 null。 */
export async function castVote(
  db: Db,
  input: { ballotId: string; choice: Choice; ipKey: string | null; visitor: string },
  spamRule: SpamRule | null = null,
): Promise<VoteResult | null> {
  const [vote] = await db.query<{ left_school: string; right_school: string; counted: boolean }>(
    `update ballot set
       choice = $3,
       voted_at = now(),
       ip_key = $4,
       counted = ($3 = 'skip' or now() - created_at >= make_interval(secs => $6)) and (
         select count(*) < $5 from ballot recent
         where recent.ip_key = $4 and recent.counted
           and recent.voted_at > now() - interval '24 hours'
       )
     where id = $1 and visitor = $2 and choice is null
     returning left_school, right_school, counted`,
    [input.ballotId, input.visitor, input.choice, input.ipKey, IP_DAILY_LIMIT, MIN_SECONDS],
  );
  if (!vote) return null;
  if (spamRule) await discountSpam(db, input.visitor, spamRule);

  const [pair] = await db.query<{ left_votes: number; right_votes: number }>(
    `select
       count(*) filter (where (case choice when 'left' then left_school else right_school end) = $1)::int as left_votes,
       count(*) filter (where (case choice when 'left' then left_school else right_school end) = $2)::int as right_votes
     from ballot
     where counted and choice in ('left', 'right')
       and ((left_school = $1 and right_school = $2) or (left_school = $2 and right_school = $1))`,
    [vote.left_school, vote.right_school],
  );
  return {
    choice: input.choice,
    counted: vote.counted,
    leftVotes: pair?.left_votes ?? 0,
    rightVotes: pair?.right_votes ?? 0,
  };
}

/** 一个访客的操作整体像不像脚本，前四个参数是 SpamRule。 */
const LOOKS_AUTOMATED = `count(*) >= $1::int
  and avg((choice = 'skip')::int) >= $2::numeric
  and avg((voted_at - created_at > make_interval(secs => $3))::int) <= $4::numeric`;

const ruleParams = (rule: SpamRule) => [
  rule.minActions,
  rule.minSkipShare,
  rule.slowSeconds,
  rule.maxSlowShare,
];

/**
 * 像脚本的访客暂停投票，换身份接着刷的就整个网络暂停。返回该暂停的是谁（访客编号或 ipKeys[0]），没事返回 null。
 * 暂停期间没有新操作，所以最多 24 小时后自己解除。
 */
export async function findPause(
  db: Db,
  input: { ipKeys: string[]; visitor: string },
  rule: SpamRule,
): Promise<string | null> {
  const flagged = await db.query<{ visitor: string }>(
    `select visitor from ballot
     where voted_at > now() - interval '24 hours' and (visitor = $5 or ip_key = any($6))
     group by visitor having ${LOOKS_AUTOMATED}`,
    [...ruleParams(rule), input.visitor, input.ipKeys],
  );
  const others = flagged.filter((row) => row.visitor !== input.visitor).length;
  if (others >= PAUSE_NETWORK_AT) return input.ipKeys[0]!;
  return others < flagged.length ? input.visitor : null;
}

/** 访客最近 24 小时的操作整体像脚本时，把这些票都标成不计入，不删行。 */
async function discountSpam(db: Db, visitor: string, rule: SpamRule): Promise<void> {
  await db.query(
    `update ballot set counted = false
     where counted and visitor = $5 and voted_at > now() - interval '24 hours' and (
       select ${LOOKS_AUTOMATED} from ballot
       where visitor = $5 and voted_at > now() - interval '24 hours'
     )`,
    [...ruleParams(rule), visitor],
  );
}

/** 被选中 +1，没被选中 −1，跳过不变。同分同名次，同分内按胜率，再按校名。 */
export async function getStandings(
  db: Db,
): Promise<{ standings: Standing[]; votes: number; voters: number }> {
  const rows = await db.query<{ school: string; wins: number; losses: number }>(
    `select school, sum(win)::int as wins, sum(1 - win)::int as losses from (
       select left_school as school, (choice = 'left')::int as win from ballot
         where counted and choice in ('left', 'right')
       union all
       select right_school, (choice = 'right')::int from ballot
         where counted and choice in ('left', 'right')
     ) sides group by school`,
  );
  const tally = new Map(rows.map((row) => [row.school, row]));
  const sorted = schools
    .map((school) => {
      const { wins, losses } = tally.get(school.slug) ?? { wins: 0, losses: 0 };
      return { school, wins, losses, score: wins - losses };
    })
    .sort(
      (a, b) =>
        b.score - a.score || winRate(b) - winRate(a) || a.school.name.localeCompare(b.school.name, "en"),
    );

  let rank = 0;
  const standings = sorted.map((row, index) => {
    if (index === 0 || row.score !== sorted[index - 1]!.score) rank = index + 1;
    return { ...row, rank };
  });
  const [people] = await db.query<{ voters: number }>(
    `select count(distinct visitor)::int as voters from ballot
     where counted and choice in ('left', 'right')`,
  );
  return {
    standings,
    votes: rows.reduce((sum, row) => sum + row.wins, 0),
    voters: people?.voters ?? 0,
  };
}

/** 一所学校对其他每一所的胜负，按对方的名次排。 */
export async function getRecords(db: Db, slug: string, standings: Standing[]): Promise<HeadToHead[]> {
  const rows = await db.query<{ opponent: string; wins: number; losses: number }>(
    `select opponent, sum(win)::int as wins, sum(1 - win)::int as losses from (
       select right_school as opponent, (choice = 'left')::int as win from ballot
         where counted and choice in ('left', 'right') and left_school = $1
       union all
       select left_school, (choice = 'right')::int from ballot
         where counted and choice in ('left', 'right') and right_school = $1
     ) games group by opponent`,
    [slug],
  );
  const tally = new Map(rows.map((row) => [row.opponent, row]));
  return standings
    .filter(({ school }) => school.slug !== slug)
    .map(({ rank, school }) => {
      const { losses, wins } = tally.get(school.slug) ?? { losses: 0, wins: 0 };
      return { losses, rank, school, wins };
    });
}

export function winRate({ wins, losses }: { wins: number; losses: number }): number {
  return wins + losses === 0 ? -1 : wins / (wins + losses);
}
