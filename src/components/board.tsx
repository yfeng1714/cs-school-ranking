"use client";

import { schoolName, text } from "@/lib/text";
import type { Standing } from "@/lib/voting";

import { useLang } from "./lang";

export function Board({ standings, votes }: { standings: Standing[]; votes: number }) {
  const lang = useLang();
  const t = text[lang];
  return (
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
            <th scope="col">
              {t.columns.rate}
              <span className="narrow">{t.columns.record}</span>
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
              <td>
                {wins + losses === 0 ? "–" : `${Math.round((wins / (wins + losses)) * 100)}%`}
                <span className="narrow">
                  {wins} / {losses}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
