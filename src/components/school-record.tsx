"use client";

import Link from "next/link";

import { schoolName, text } from "@/lib/text";
import type { HeadToHead, Standing } from "@/lib/voting";

import { signed } from "./board";
import { useLang } from "./lang";

export function SchoolRecord({ records, standing }: { records: HeadToHead[]; standing: Standing }) {
  const lang = useLang();
  const t = text[lang];
  const { losses, rank, school, score, wins } = standing;
  const played = wins + losses;
  const ahead = records.filter((row) => row.wins > row.losses).length;
  const behind = records.filter((row) => row.wins < row.losses).length;
  const tied = records.filter((row) => row.wins === row.losses && row.wins > 0).length;
  const facts = [
    [t.columns.rank, played === 0 ? "–" : rank],
    [t.columns.score, signed(score)],
    [t.columns.rate, played === 0 ? "–" : `${Math.round((wins / played) * 100)}%`],
    [t.columns.record, `${wins} / ${losses}`],
  ] as const;

  return (
    <>
      <div className="banner" style={{ background: school.bg, color: school.fg }}>
        <div>
          <h1>{school.short}</h1>
          <p>{schoolName(school, lang)}</p>
          <p>
            {school.place} · {t[school.kind]}
          </p>
          <dl>
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <main>
        <h2 className="versus__title">{t.versus}</h2>
        <p className="lede">{t.versusLede(ahead, tied, behind)}</p>
        <ol className="versus">
          {records.map((row) => (
            <li key={row.school.slug}>
              <span className="versus__rank">{row.rank}</span>
              <Link href={`/school/${row.school.slug}`} prefetch={false}>
                {row.school.short}
              </Link>
              {row.wins + row.losses === 0 ? (
                <span className="versus__none">{t.noVotes}</span>
              ) : (
                <>
                  <span className="versus__wins" data-ahead={row.wins > row.losses}>
                    {row.wins}
                  </span>
                  {/* 跟投票页一样，两边铺各自的校色，分界线就是得票比例 */}
                  <span aria-hidden="true" className="versus__bar">
                    <span style={{ background: school.bg, flexGrow: row.wins }} />
                    <span style={{ background: row.school.bg, flexGrow: row.losses }} />
                  </span>
                  <span className="versus__losses" data-ahead={row.losses > row.wins}>
                    {row.losses}
                  </span>
                </>
              )}
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
