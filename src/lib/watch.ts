import type { Db } from "./db";

/** 最近两小时的投票整体看着不对劲的标准，满足任何一条就算。 */
export interface AlertRule {
  minActions: number;
  maxPeople: number;
  maxSkipShare: number;
  maxSchoolShare: number;
}

/** 数值放在环境变量 ALERT_RULE 里，按上面的顺序用逗号隔开。没填就不启用，填错就报错。 */
export function parseAlertRule(value: string | undefined): AlertRule | null {
  if (!value) return null;
  const parts = value.split(",").map(Number);
  if (parts.length !== 4 || !parts.every((part) => part > 0)) throw new Error("ALERT_RULE 格式不对");
  const [minActions, maxPeople, maxSkipShare, maxSchoolShare] = parts as [number, number, number, number];
  return { minActions, maxPeople, maxSkipShare, maxSchoolShare };
}

/** 不计入的票也算在内：就算榜单没受影响，有人在刷也该知道。 */
export async function looksUnusual(db: Db, rule: AlertRule): Promise<boolean> {
  const [recent] = await db.query<{ actions: number; people: number; skips: number; top: number }>(
    `with recent as (
       select visitor, case choice when 'left' then left_school when 'right' then right_school end as winner
       from ballot where voted_at > now() - interval '2 hours'
     )
     select count(*)::int as actions,
       count(distinct visitor)::int as people,
       (count(*) - count(winner))::int as skips,
       coalesce((select max(wins) from (
         select count(*)::int as wins from recent where winner is not null group by winner
       ) tally), 0) as top
     from recent`,
  );
  if (!recent) return false;
  const { actions, people, skips, top } = recent;
  const votes = actions - skips;
  return (
    people >= rule.maxPeople ||
    (actions >= rule.minActions && skips / actions >= rule.maxSkipShare) ||
    (votes >= rule.minActions && top / votes >= rule.maxSchoolShare)
  );
}
