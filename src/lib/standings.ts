import { getDb } from "./db";
import { getStandings } from "./voting";

// 同一个实例 5 秒内复用结果，很多人同时刷榜单也不会一直查库。
let cached: { at: number; data: ReturnType<typeof getStandings> } | undefined;

export function loadStandings() {
  if (!cached || Date.now() - cached.at > 5_000) {
    const data = getDb().then(getStandings);
    cached = { at: Date.now(), data };
    data.catch(() => (cached = undefined));
  }
  return cached.data;
}
