import type { Metadata } from "next";

import { Header } from "@/components/header";
import { getDb } from "@/lib/db";
import { schoolName, text, toLang } from "@/lib/text";
import { getStandings, winRate } from "@/lib/voting";

interface Props {
  params: Promise<{ lang: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: text[toLang((await params).lang)].nav.ranking };
}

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

export default async function Ranking({ params }: Props) {
  const lang = toLang((await params).lang);
  const t = text[lang];
  const { standings, votes } = await loadStandings();
  return (
    <>
      <Header lang={lang} path="/ranking" />
      <main>
        <h1>{t.nav.ranking}</h1>
        <p className="lede">{t.lede(standings.length, votes)}</p>
        <table className="board">
          <thead>
            <tr>
              <th scope="col">{t.columns.rank}</th>
              <th scope="col">{t.columns.school}</th>
              <th scope="col">{t.columns.score}</th>
              <th className="wide" scope="col">
                {t.columns.record}
              </th>
              <th className="wide" scope="col">
                {t.columns.rate}
              </th>
            </tr>
          </thead>
          <tbody>
            {standings.map(({ losses, rank, school, score, wins }) => (
              <tr key={school.slug}>
                <td>{votes === 0 ? "–" : rank}</td>
                <td>
                  <div className="board__school">
                    <span className="chip" style={{ background: school.bg, color: school.fg }}>
                      {school.short}
                    </span>
                    <span>{schoolName(school, lang)}</span>
                  </div>
                </td>
                <td className="board__score">
                  {score > 0 ? `+${score}` : String(score).replace("-", "−")}
                </td>
                <td className="wide">
                  {wins} / {losses}
                </td>
                <td className="wide">
                  {wins + losses === 0 ? "–" : `${Math.round(winRate({ losses, wins }) * 100)}%`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </main>
    </>
  );
}
