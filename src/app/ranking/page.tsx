import { Board } from "@/components/board";
import { Header } from "@/components/header";
import { getDb } from "@/lib/db";
import { getStandings } from "@/lib/voting";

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
  return (
    <>
      <Header path="/ranking" />
      <Board standings={standings} votes={votes} />
    </>
  );
}
