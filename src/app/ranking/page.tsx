import type { Metadata } from "next";
import Link from "next/link";

import { Pennant } from "@/components/pennant";
import { getDb } from "@/lib/db";
import { getStandings, winRate } from "@/lib/voting";

export const metadata: Metadata = { title: "榜单" };
export const dynamic = "force-dynamic";

// 同一个实例 5 秒内复用结果，很多人同时刷榜单也不会一直查库。
let cached: { at: number; data: ReturnType<typeof getStandings> } | undefined;

function loadStandings() {
  if (!cached || Date.now() - cached.at > 5_000) {
    const data = getDb().then(getStandings);
    cached = { at: Date.now(), data };
    data.catch(() => (cached = undefined));
  }
  return cached.data;
}

export default async function Ranking() {
  const { standings, votes } = await loadStandings();
  if (votes === 0) {
    return (
      <div className="notice">
        <p>还没有人投票，榜单是空的。</p>
        <Link className="button" href="/">
          投第一票
        </Link>
      </div>
    );
  }
  return (
    <>
      <h1>榜单</h1>
      <p className="lede">
        {standings.length} 所学校，{votes.toLocaleString("zh-CN")} 张有效票。被选中 +1，没被选中 −1。
      </p>
      <table className="board">
        <thead>
          <tr>
            <th scope="col">名次</th>
            <th scope="col">学校</th>
            <th scope="col">分数</th>
            <th className="wide" scope="col">
              胜 / 负
            </th>
            <th className="wide" scope="col">
              胜率
            </th>
          </tr>
        </thead>
        <tbody>
          {standings.map((row) => (
            <tr key={row.school.slug}>
              <td>{row.rank}</td>
              <td>
                <div className="board__school">
                  <Pennant school={row.school} />
                  <span>
                    {row.school.name}
                    <small>{row.school.zh}</small>
                  </span>
                </div>
              </td>
              <td className="board__score">
                {row.score > 0 ? `+${row.score}` : String(row.score).replace("-", "−")}
              </td>
              <td className="wide">
                {row.wins} / {row.losses}
              </td>
              <td className="wide">
                {row.wins + row.losses === 0 ? "—" : `${Math.round(winRate(row) * 100)}%`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
