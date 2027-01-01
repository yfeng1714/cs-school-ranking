import { afterEach, expect, it, vi } from "vitest";

import { getIpKeys } from "@/lib/visitor";

let ip: string | null = null;
vi.mock("next/headers", () => ({ cookies: vi.fn(), headers: async () => ({ get: () => ip }) }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

it("网络散列每天换，但认得出昨天的", async () => {
  vi.stubEnv("DATABASE_URL", "secret");
  ip = "192.0.2.1";
  vi.useFakeTimers({ now: new Date("2026-12-31T23:59:00Z") });
  const before = await getIpKeys();
  vi.setSystemTime(new Date("2027-01-01T00:01:00Z"));
  const after = await getIpKeys();
  expect(after[0]).not.toBe(before[0]);
  expect(after[1]).toBe(before[0]);
  ip = "192.0.2.2";
  expect((await getIpKeys())[0]).not.toBe(after[0]);
});

it("拿不到 IP 时不认网络", async () => {
  vi.stubEnv("DATABASE_URL", "secret");
  ip = null;
  expect(await getIpKeys()).toEqual([]);
});
