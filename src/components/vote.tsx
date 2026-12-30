"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { School } from "@/lib/schools";
import type { Ballot, Choice, VoteResult } from "@/lib/voting";

import { Pennant } from "./pennant";

type State =
  | { kind: "loading" }
  | { kind: "choosing"; ballot: Ballot }
  | { kind: "result"; ballot: Ballot; result: VoteResult; next: Ballot | null }
  | { kind: "done" }
  | { kind: "error" };

interface Reply {
  result: VoteResult | null;
  next: Ballot | null;
}

async function post(body: { ballotId?: string; choice?: Choice }): Promise<Reply> {
  const response = await fetch("/api/ballot", {
    body: JSON.stringify(body),
    headers: { "content-type": "application/json" },
    method: "POST",
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as Reply;
}

const show = (ballot: Ballot | null): State =>
  ballot ? { kind: "choosing", ballot } : { kind: "done" };

export function Vote() {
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
    } catch {
      setState({ kind: "error" });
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

  if (state.kind === "loading") return <p className="notice">正在抽学校…</p>;
  if (state.kind === "error") {
    return (
      <div className="notice" role="alert">
        <p>没连上，这一票可能没记上。</p>
        <button className="button" onClick={() => void send(null)} type="button">
          再试一次
        </button>
      </div>
    );
  }
  if (state.kind === "done") {
    return (
      <div className="notice">
        <p>今天的票投完了，明天再来。</p>
        <a className="button" href="/ranking">
          去看榜单
        </a>
      </div>
    );
  }

  const { ballot } = state;
  const result = state.kind === "result" ? state.result : null;
  const total = result ? result.leftVotes + result.rightVotes : 0;
  const remaining = state.kind === "result" ? (state.next?.remaining ?? 0) : ballot.remaining;

  return (
    <>
      <div className="duel" key={ballot.id}>
        {(["left", "right"] as const).map((side) => (
          <Side
            key={side}
            onChoose={() => void send(ballot, side)}
            outcome={
              result && {
                chosen: result.choice === side,
                total,
                votes: side === "left" ? result.leftVotes : result.rightVotes,
              }
            }
            school={ballot[side]}
          />
        ))}
      </div>
      <div className="duel__foot">
        <button className="button" data-primary={result !== null} onClick={moveOn} type="button">
          {result ? "下一组" : "都不熟，跳过"}
        </button>
        <p aria-live="polite">
          {result && !result.counted
            ? "你所在的网络今天票数太多，这一票没有计入榜单。"
            : `今天还能投 ${remaining} 组`}
        </p>
        <p className="keys">键盘：← → 选学校，↓ {result ? "下一组" : "跳过"}</p>
      </div>
    </>
  );
}

function Side({
  onChoose,
  outcome,
  school,
}: {
  onChoose(): void;
  outcome: { chosen: boolean; total: number; votes: number } | null;
  school: School;
}) {
  // 没计入的票可能让总数为 0。
  const percent = outcome?.total ? Math.round((outcome.votes / outcome.total) * 100) : 0;
  return (
    <button
      className="side"
      data-outcome={outcome ? (outcome.chosen ? "chosen" : "passed") : undefined}
      disabled={outcome !== null}
      onClick={onChoose}
      type="button"
    >
      <Pennant school={school} />
      <span className="side__name">{school.name}</span>
      <span className="side__zh">{school.zh}</span>
      <span className="side__meta">
        {outcome ? (
          <>
            <strong>{percent}%</strong> 选这所，{outcome.votes} 票
          </>
        ) : (
          `${school.place} · ${school.kind}`
        )}
      </span>
    </button>
  );
}
