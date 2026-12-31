import { Board } from "@/components/board";
import { Header } from "@/components/header";
import { loadStandings } from "@/lib/standings";

// 页面生成一次用一分钟，人多时也不会一直查库。
export const revalidate = 60;

export default async function Ranking() {
  const { standings, voters, votes } = await loadStandings();
  return (
    <>
      <Header path="/ranking" />
      <Board standings={standings} voters={voters} votes={votes} />
    </>
  );
}
