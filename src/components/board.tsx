"use client";

import Link from "next/link";

import { schoolName, text } from "@/lib/text";
import type { Standing } from "@/lib/voting";

import { useLang } from "./lang";

export const signed = (score: number) =>
  score > 0 ? `+${score}` : String(score).replace("-", "−");

export function Board({
  standings,
  voters,
  votes,
}: {
  standings: Standing[];
  voters: number;
  votes: number;
}) {
  const lang = useLang();
  const t = text[lang];
  return (
    <main>
      <h1>{t.nav.ranking}</h1>
      <p className="lede">
        {t.lede(standings.length, votes, voters)}
        <br />
        {t.openSchool}
      </p>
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
                <Link className="board__school" href={`/school/${school.slug}`} prefetch={false}>
                  <span className="chip" style={{ background: school.bg, color: school.fg }}>
                    {school.short}
                  </span>
                  <span>{schoolName(school, lang)}</span>
                </Link>
              </td>
              <td className="board__score">{signed(score)}</td>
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
