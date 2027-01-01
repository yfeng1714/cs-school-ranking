import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";

import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import type { Db } from "@/lib/db";
import { schools } from "@/lib/schools";
import {
  castVote,
  DAILY_LIMIT,
  findPause,
  getRecords,
  getStandings,
  IP_DAILY_LIMIT,
  nextBallot,
  PAUSE_NETWORK_AT,
  parseSpamRule,
  randomPair,
  type Choice,
} from "@/lib/voting";
import { looksUnusual, parseAlertRule } from "@/lib/watch";

let pg: PGlite;
let db: Db;

beforeAll(async () => {
  pg = await PGlite.create();
  await pg.exec(await readFile("schema.sql", "utf8"));
  db = { query: async <T>(sql: string, params?: unknown[]) => (await pg.query<T>(sql, params)).rows };
}, 30_000);

beforeEach(async () => {
  await pg.exec("truncate ballot");
});

async function vote(visitor: string, choice: Choice, ipKey: string | null = null) {
  const ballot = (await nextBallot(db, visitor))!;
  await pg.query(`update ballot set created_at = now() - interval '2 seconds' where id = $1`, [ballot.id]);
  return { ballot, result: await castVote(db, { ballotId: ballot.id, choice, ipKey, visitor }) };
}

describe("投票", () => {
  it("选中 +1，另一所 −1", async () => {
    const { ballot, result } = await vote(randomUUID(), "right");
    expect(result).toEqual({ choice: "right", counted: true, leftVotes: 0, rightVotes: 1 });
    const { standings, votes } = await getStandings(db);
    const score = (slug: string) => standings.find((row) => row.school.slug === slug)!.score;
    expect(score(ballot.right.slug)).toBe(1);
    expect(score(ballot.left.slug)).toBe(-1);
    expect(votes).toBe(1);
    expect(standings[0]!.rank).toBe(1);
    expect(standings[1]!.rank).toBe(2);
    expect(standings[2]!.rank).toBe(2);
    expect(standings.at(-1)!.rank).toBe(schools.length);
  });

  it("没有票时所有学校都在榜上，都是 0 分", async () => {
    const { standings, votes } = await getStandings(db);
    expect(votes).toBe(0);
    expect(standings).toHaveLength(schools.length);
    expect(standings.every((row) => row.score === 0 && row.rank === 1)).toBe(true);
  });

  it("跳过不改分，但消耗次数", async () => {
    const visitor = randomUUID();
    await vote(visitor, "skip");
    const { standings, votes } = await getStandings(db);
    expect(votes).toBe(0);
    expect(standings.every((row) => row.score === 0 && row.rank === 1)).toBe(true);
    expect((await nextBallot(db, visitor))!.remaining).toBe(DAILY_LIMIT - 1);
  });

  it("刷新换不到新的一组，并发请求也一样", async () => {
    const visitor = randomUUID();
    const ballots = await Promise.all(Array.from({ length: 5 }, () => nextBallot(db, visitor)));
    expect(new Set(ballots.map((ballot) => ballot!.id)).size).toBe(1);
  });

  it("同一组不能投两次，也不能替别人投", async () => {
    const visitor = randomUUID();
    const { ballot } = await vote(visitor, "left");
    const again = { ballotId: ballot.id, choice: "right" as const, ipKey: null, visitor };
    expect(await castVote(db, again)).toBeNull();

    const open = (await nextBallot(db, visitor))!;
    expect(await castVote(db, { ...again, ballotId: open.id, visitor: randomUUID() })).toBeNull();
    expect((await getStandings(db)).votes).toBe(1);
  });

  it("左右对调的同一对学校合并统计", async () => {
    await pg.query(
      `insert into ballot (visitor, left_school, right_school, choice, voted_at)
       values ($1, 'mit', 'cmu', 'left', now()), ($1, 'cmu', 'mit', 'left', now())`,
      [randomUUID()],
    );
    const visitor = randomUUID();
    const inserted = await pg.query<{ id: string }>(
      `insert into ballot (visitor, left_school, right_school, created_at)
       values ($1, 'cmu', 'mit', now() - interval '2 seconds') returning id`,
      [visitor],
    );
    const ballotId = inserted.rows[0]!.id;
    const result = await castVote(db, { ballotId, choice: "right", ipKey: null, visitor });
    expect(result).toMatchObject({ leftVotes: 1, rightVotes: 2 });
  });

  it("学校页：左右两边的胜负合在一起，不计入的票不算", async () => {
    await pg.query(
      `insert into ballot (visitor, left_school, right_school, choice, voted_at, counted) values
         ($1, 'mit', 'cmu', 'left', now(), true),
         ($1, 'cmu', 'mit', 'left', now(), true),
         ($1, 'cmu', 'mit', 'right', now(), true),
         ($1, 'mit', 'cmu', 'skip', now(), true),
         ($1, 'mit', 'cmu', 'left', now(), false),
         ($2, 'yale', 'cmu', 'left', now(), true)`,
      [randomUUID(), randomUUID()],
    );
    const { standings, voters } = await getStandings(db);
    const records = await getRecords(db, "mit", standings);
    expect(voters).toBe(2);
    expect(records).toHaveLength(schools.length - 1);
    expect(records.find((row) => row.school.slug === "cmu")).toMatchObject({ losses: 1, wins: 2 });
    expect(records.find((row) => row.school.slug === "yale")).toMatchObject({ losses: 0, wins: 0 });
  });

  it("到每日上限就不再发", async () => {
    const visitor = randomUUID();
    await pg.query(
      `insert into ballot (visitor, left_school, right_school, choice, voted_at)
       select $1, 'mit', 'cmu', 'skip', now() from generate_series(1, $2::int)`,
      [visitor, DAILY_LIMIT],
    );
    expect(await nextBallot(db, visitor)).toBeNull();
  });

  it("同一网络超过上限的票不计入榜单", async () => {
    await pg.query(
      `insert into ballot (visitor, left_school, right_school, choice, voted_at, ip_key)
       select gen_random_uuid(), 'mit', 'cmu', 'left', now(), 'dorm' from generate_series(1, $1::int)`,
      [IP_DAILY_LIMIT],
    );
    expect((await vote(randomUUID(), "left", "dorm")).result!.counted).toBe(false);
    expect((await vote(randomUUID(), "left", "home")).result!.counted).toBe(true);
    expect((await getStandings(db)).votes).toBe(IP_DAILY_LIMIT + 1);
  });

  it("快得不像人的票不计入榜单，跳得快没关系", async () => {
    const visitor = randomUUID();
    const instant = async (choice: Choice) => {
      const ballot = (await nextBallot(db, visitor))!;
      return (await castVote(db, { ballotId: ballot.id, choice, ipKey: "home", visitor }))!.counted;
    };
    expect(await instant("left")).toBe(false);
    expect(await instant("skip")).toBe(true);
    expect((await getStandings(db)).votes).toBe(0);
  });

  describe("像脚本的访客", () => {
    const rule = parseSpamRule("10,0.5,3,0.1");

    /** 先放 9 次操作，再投第 10 票，返回这个访客计入榜单的票数。 */
    async function countedAfter(skips: number, seconds: number, spamRule = rule) {
      const visitor = randomUUID();
      await pg.query(
        `insert into ballot (visitor, left_school, right_school, choice, created_at, voted_at)
         select $1, 'mit', 'cmu', case when n <= $2::int then 'skip' else 'left' end,
           now() - make_interval(secs => 60 + $3::float), now() - interval '60 seconds'
         from generate_series(1, 9) n`,
        [visitor, skips, seconds],
      );
      const ballot = (await nextBallot(db, visitor))!;
      await pg.query(`update ballot set created_at = now() - interval '1 second' where id = $1`, [ballot.id]);
      const vote = { ballotId: ballot.id, choice: "left" as const, ipKey: null, visitor };
      await castVote(db, vote, spamRule);
      const { rows } = await pg.query<{ votes: number }>(
        `select count(*)::int as votes from ballot where visitor = $1 and counted and choice <> 'skip'`,
        [visitor],
      );
      return rows[0]!.votes;
    }

    it("跳得多又一直很快，之前的票也一起不计入", async () => {
      expect(await countedAfter(7, 1)).toBe(0);
    });

    it("只是跳得多，或者只是投得快，照常计入", async () => {
      expect(await countedAfter(7, 5)).toBe(3);
      expect(await countedAfter(2, 1)).toBe(8);
    });

    it("没设数值就不启用，格式不对直接报错", async () => {
      expect(await countedAfter(7, 1, parseSpamRule(undefined))).toBe(3);
      expect(() => parseSpamRule("10,0.5")).toThrow();
      expect(() => parseSpamRule("10,abc,3,0.1")).toThrow();
    });

    it("不影响别的访客", async () => {
      const { result } = await vote(randomUUID(), "left");
      expect(result!.counted).toBe(true);
      await countedAfter(7, 1);
      expect((await getStandings(db)).votes).toBe(1);
    });
  });

  describe("暂停投票", () => {
    const rule = parseSpamRule("10,0.5,3,0.1")!;

    /** 一个访客在某个网络上操作 10 次，每次用 seconds 秒。 */
    async function act(ipKey: string, seconds: number, ago = "1 hour") {
      const visitor = randomUUID();
      await pg.query(
        `insert into ballot (visitor, left_school, right_school, choice, created_at, voted_at, ip_key)
         select $1, 'mit', 'cmu', 'skip', now() - $4::interval - make_interval(secs => $3::float),
           now() - $4::interval, $2 from generate_series(1, 10)`,
        [visitor, ipKey, seconds, ago],
      );
      return visitor;
    }
    const pause = (visitor: string, ...ipKeys: string[]) => findPause(db, { ipKeys, visitor }, rule);

    it("像脚本的访客自己停，同网络只有一个时不连累别人", async () => {
      const script = await act("dorm", 1);
      expect(await pause(script, "dorm")).toBe(script);
      expect(await pause(script)).toBe(script);
      expect(await pause(randomUUID(), "dorm")).toBeNull();
    });

    it("换身份接着刷，整个网络都停，昨天的散列也认", async () => {
      for (let i = 0; i < PAUSE_NETWORK_AT; i += 1) await act("yesterday", 1);
      expect(await pause(randomUUID(), "today", "yesterday")).toBe("today");
      expect(await pause(randomUUID(), "home")).toBeNull();
    });

    it("正常投的人再多也不停，过了 24 小时就解除", async () => {
      for (let i = 0; i < 5; i += 1) await act("campus", 5);
      for (let i = 0; i < 5; i += 1) await act("campus", 1, "25 hours");
      expect(await pause(randomUUID(), "campus")).toBeNull();
    });
  });

  it("学校从名单删掉后，旧的那组会换掉", async () => {
    const visitor = randomUUID();
    await pg.query(
      `insert into ballot (visitor, left_school, right_school) values ($1, 'closed', 'mit')`,
      [visitor],
    );
    const ballot = (await nextBallot(db, visitor))!;
    expect(schools).toContain(ballot.left);
  });
});

describe("异常提醒", () => {
  const rule = parseAlertRule("20,15,0.5,0.4")!;

  /** 每个访客各投一次：winners 是选中的学校，空的算跳过。 */
  async function fill(winners: (string | null)[], ago = "10 minutes") {
    for (const winner of winners) {
      const left = winner ?? "mit";
      await pg.query(
        `insert into ballot (visitor, left_school, right_school, choice, voted_at, counted)
         values ($1, $2, $3, $4, now() - $5::interval, false)`,
        [people[(seat += 1) % people.length], left, left === "cmu" ? "mit" : "cmu", winner ? "left" : "skip", ago],
      );
    }
  }
  const people = Array.from({ length: 10 }, () => randomUUID());
  let seat = 0;
  const spread = schools.slice(0, 10).map((school) => school.slug);

  it("没人投或平常的投票不提醒", async () => {
    expect(await looksUnusual(db, rule)).toBe(false);
    await fill([...spread, ...spread, ...spread, null, null]);
    expect(await looksUnusual(db, rule)).toBe(false);
  });

  it("跳过太多，或票集中在一所学校，会提醒", async () => {
    await fill([...spread, ...Array<null>(15).fill(null)]);
    expect(await looksUnusual(db, rule)).toBe(true);
    await pg.exec("truncate ballot");
    await fill([...spread, ...Array<string>(12).fill("mit")]);
    expect(await looksUnusual(db, rule)).toBe(true);
  });

  it("人数暴涨会提醒，两小时前的不算", async () => {
    for (let i = 0; i < 15; i += 1) await vote(randomUUID(), "left");
    expect(await looksUnusual(db, rule)).toBe(true);
    await pg.exec("update ballot set voted_at = now() - interval '3 hours' where voted_at is not null");
    expect(await looksUnusual(db, rule)).toBe(false);
  });

  it("没设数值就不启用，格式不对直接报错", () => {
    expect(parseAlertRule("")).toBeNull();
    expect(() => parseAlertRule("1,2,3")).toThrow();
  });
});

describe("学校名单", () => {
  it("slug 和简称不重复，字和底色看得清", () => {
    expect(new Set(schools.map((school) => school.slug)).size).toBe(schools.length);
    expect(new Set(schools.map((school) => school.short)).size).toBe(schools.length);
    for (const school of schools) {
      expect(contrast(school.bg, school.fg), school.slug).toBeGreaterThan(4.5);
    }
  });

  it("抽出来的两所永远不同，每所都抽得到", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 5000; i += 1) {
      const [a, b] = randomPair();
      expect(a).not.toBe(b);
      seen.add(a.slug).add(b.slug);
    }
    expect(seen.size).toBe(schools.length);
  });
});

function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((at) => {
      const value = parseInt(hex.slice(at, at + 2), 16) / 255;
      return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}
