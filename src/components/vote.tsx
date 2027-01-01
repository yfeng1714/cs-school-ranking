"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import type { School } from "@/lib/schools";
import { schoolName, text, type Lang } from "@/lib/text";
import type { Ballot, Choice, VoteResult } from "@/lib/voting";

import { useLang } from "./lang";

type State =
  | { kind: "loading" }
  | { kind: "choosing"; ballot: Ballot }
  | { kind: "result"; ballot: Ballot; result: VoteResult; next: Ballot | null }
  | { kind: "done" }
  | { kind: "error"; reason: "blocked" | "error" | "paused" };

interface Reply {
  result: VoteResult | null;
  next: Ballot | null;
}

/** 没通过机器人检测。多半是脚本，也可能是广告拦截插件挡住了验证。 */
class Blocked extends Error {}

/** 这个浏览器或网络刷得像脚本，暂停投票。 */
class Paused extends Error {}

async function post(body: { ballotId?: string; choice?: Choice }): Promise<Reply> {
  const response = await fetch("/api/ballot", {
    body: JSON.stringify(body),
    headers: { "content-type": "application/json" },
    method: "POST",
  });
  if (response.status === 403) throw new Blocked();
  if (response.status === 429) throw new Paused();
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as Reply;
}

const show = (ballot: Ballot | null): State =>
  ballot ? { kind: "choosing", ballot } : { kind: "done" };

export function Vote() {
  const lang = useLang();
  return (
    <>
      <h1 className="question">{text[lang].question}</h1>
      <Matchup lang={lang} />
    </>
  );
}

function Matchup({ lang }: { lang: Lang }) {
  const t = text[lang];
  const [state, setState] = useState<State>({ kind: "loading" });
  // 用 ref 挡重复提交：连点两下时 state 还没来得及更新。
  const busy = useRef(false);

  const send = useCallback(async (ballot: Ballot | null, choice?: Choice) => {
    if (busy.current) return;
    busy.current = true;
    try {
      const { next, result } = await post(ballot && choice ? { ballotId: ballot.id, choice } : {});
      setState(
        ballot && result && choice !== "skip"
          ? { kind: "result", ballot, next, result }
          : show(next),
      );
    } catch (error) {
      const reason =
        error instanceof Paused ? "paused" : error instanceof Blocked ? "blocked" : "error";
      setState({ kind: "error", reason });
    } finally {
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    void send(null);
  }, [send]);

  const moveOn = useCallback(() => {
    if (state.kind === "choosing") void send(state.ballot, "skip");
    if (state.kind === "result") setState(show(state.next));
  }, [send, state]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "ArrowDown" && (state.kind === "choosing" || state.kind === "result")) {
        event.preventDefault();
        moveOn();
      } else if (state.kind === "choosing" && event.key === "ArrowLeft") {
        void send(state.ballot, "left");
      } else if (state.kind === "choosing" && event.key === "ArrowRight") {
        void send(state.ballot, "right");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [moveOn, send, state]);

  if (state.kind === "loading") return <p className="notice">{t.loading}</p>;
  if (state.kind === "error") {
    return (
      <div className="notice" role="alert">
        <p>{t[state.reason]}</p>
        {state.reason === "paused" ? (
          <Link className="button" href="/ranking">
            {t.seeRanking}
          </Link>
        ) : (
          <button className="button" onClick={() => void send(null)} type="button">
            {t.retry}
          </button>
        )}
      </div>
    );
  }
  if (state.kind === "done") {
    return (
      <div className="notice">
        <p>{t.done}</p>
        <Link className="button" href="/ranking">
          {t.seeRanking}
        </Link>
      </div>
    );
  }

  const { ballot } = state;
  const result = state.kind === "result" ? state.result : null;
  const total = result ? result.leftVotes + result.rightVotes : 0;
  // 没计入的票可能让总数为 0，这时分界线留在中间。
  const share = result && total > 0 ? Math.round((result.leftVotes / total) * 100) : 50;
  const remaining = state.kind === "result" ? (state.next?.remaining ?? 0) : ballot.remaining;
  // 分界线滑到真实比例，但给少的一边留出放校名的地方。
  const split = Math.min(72, Math.max(28, share));

  return (
    <>
      <div
        className="arena"
        data-result={result !== null}
        key={ballot.id}
        style={{ "--left": `${split}fr`, "--right": `${100 - split}fr` } as CSSProperties}
      >
        {(["left", "right"] as const).map((side) => (
          <Side
            key={side}
            lang={lang}
            onChoose={() => void send(ballot, side)}
            outcome={
              result && {
                chosen: result.choice === side,
                percent: total === 0 ? null : side === "left" ? share : 100 - share,
                votes: side === "left" ? result.leftVotes : result.rightVotes,
              }
            }
            school={ballot[side]}
          />
        ))}
        {result ? null : (
          <span aria-hidden="true" className="arena__or">
            {t.or}
          </span>
        )}
      </div>
      <div className="controls">
        <p aria-live="polite">{result && !result.counted ? t.notCounted : t.left(remaining)}</p>
        <button className="button" data-primary={result !== null} onClick={moveOn} type="button">
          {result ? t.next : t.skip}
        </button>
        <p className="keys">{result ? t.keysNext : t.keysChoose}</p>
      </div>
    </>
  );
}

function Side({
  lang,
  onChoose,
  outcome,
  school,
}: {
  lang: Lang;
  onChoose(): void;
  outcome: { chosen: boolean; percent: number | null; votes: number } | null;
  school: School;
}) {
  const t = text[lang];
  // 按最长的单词定字号，保证单词不会从中间断开。
  const longest = Math.max(...school.short.split(/[ –]/).map((word) => word.length), 4);
  return (
    <button
      className="side"
      disabled={outcome !== null}
      onClick={onChoose}
      style={{ background: school.bg, color: school.fg, "--longest": longest } as CSSProperties}
      type="button"
    >
      <span className="side__top">
        {outcome ? (
          <>
            {outcome.percent === null ? null : (
              <span className="side__percent">{outcome.percent}%</span>
            )}
            <span>
              {t.votes(outcome.votes)}
              {outcome.chosen ? <span className="side__pick">{t.yourPick}</span> : null}
            </span>
          </>
        ) : (
          <span>
            {school.place}
            <span className="side__kind">{t[school.kind]}</span>
          </span>
        )}
      </span>
      <span>
        <span className="side__short">{school.short}</span>
        <span className="side__name">{schoolName(school, lang)}</span>
      </span>
    </button>
  );
}
