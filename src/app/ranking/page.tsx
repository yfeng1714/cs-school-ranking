import { Board } from "@/components/board";
import { Header } from "@/components/header";
import { loadStandings } from "@/lib/standings";

export const dynamic = "force-dynamic";

export default async function Ranking() {
  const { standings, voters, votes } = await loadStandings();
  return (
    <>
      <Header path="/ranking" />
      <Board standings={standings} voters={voters} votes={votes} />
    </>
  );
}
