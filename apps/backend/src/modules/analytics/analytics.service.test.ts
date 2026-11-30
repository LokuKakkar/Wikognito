import { describe, expect, it } from "vitest";
import { AnalyticsService } from "./analytics.service.js";
import type { AnalyticsRepository, PeriodAggregate, WindowFilter } from "./analytics.repository.js";

const empty: PeriodAggregate = {
  games: 0,
  won: 0,
  players: 0,
  returning: 0,
  loggedInWins: 0,
  medianSolveMs: null,
  p90SolveMs: null,
  medianSolveGuesses: null,
  p90SolveGuesses: null,
};

function fakeRepo(overrides: Partial<Record<keyof AnalyticsRepository, unknown>> = {}) {
  const seen: WindowFilter[] = [];
  const repo = {
    gamesByDay: async (f: WindowFilter) => {
      seen.push(f);
      return [{ day: "2026-11-29", games: 10, won: 6, gaveUp: 4, players: 8, daily: 7, archive: 3 }];
    },
    periodAggregate: async (f: WindowFilter) =>
      f.from.toISOString().startsWith("2026-11-24")
        ? { ...empty, games: 10, won: 6, players: 8, returning: 2, medianSolveMs: 90_000 }
        : { ...empty, games: 5, won: 1, players: 4 },
    signupsByDay: async () => [{ day: "2026-11-30", password: 1, google: 2 }],
    todayPuzzle: async () => ({ puzzleId: "p1", puzzleNumber: 42, title: "Ada Lovelace" }),
    puzzlePeriod: async () => ({ plays: 4, won: 3, medianDurationMs: 60_000 }),
    bySource: async () => [],
    wonHistogram: async () => new Map([[0, 2]]),
    accuracyHistogram: async () => new Map(),
    userTotals: async () => ({ users: 10, verified: 4 }),
    usersCreatedBefore: async () => 7,
    playerDays: async () => [
      { player: "u1", day: "2026-11-29" },
      { player: "u1", day: "2026-11-30" },
    ],
    topPlayers: async () => [
      { userId: "u1", displayName: null, wins: 2, games: 2, lastPlayedAt: new Date("2026-11-30T10:00:00Z") },
    ],
    puzzleAggregates: async () => [
      { puzzleId: "p1", puzzleNumber: 42, date: new Date("2026-11-30T00:00:00Z"), title: "Ada", plays: 20, won: 19, gaveUp: 1, medianDurationMs: 60_000, medianGuessCount: 12 },
    ],
    ...overrides,
  };
  return { repo: repo as unknown as AnalyticsRepository, seen };
}

const now = () => new Date("2026-11-30T12:00:00Z");

describe("AnalyticsService", () => {
  it("builds the overview with deltas, a zero-filled series and today's case", async () => {
    const { repo } = fakeRepo();
    const overview = await new AnalyticsService(repo, now).overview({ days: 7, includeDemo: false });
    expect(overview.range).toEqual({ from: "2026-11-24", to: "2026-11-30", days: 7 });
    expect(overview.series).toHaveLength(7);
    expect(overview.series.find((p) => p.day === "2026-11-29")?.gamesPlayed).toBe(10);
    expect(overview.series.find((p) => p.day === "2026-11-30")?.signups).toBe(3);
    expect(overview.kpis.winRate).toEqual({ value: 0.6, previous: 0.2 });
    expect(overview.kpis.newSignups.value).toBe(3);
    expect(overview.todayCase).toMatchObject({ title: "Ada Lovelace", plays: 4, winRate: 0.75 });
  });

  it("passes the demo toggle and an exclusive end date to the repository", async () => {
    const { repo, seen } = fakeRepo();
    await new AnalyticsService(repo, now).overview({ days: 1, includeDemo: true });
    expect(seen[0]!.includeDemo).toBe(true);
    expect(seen[0]!.toExclusive.toISOString()).toBe("2026-12-01T00:00:00.000Z");
  });

  it("returns safe empties when there is no data", async () => {
    const { repo } = fakeRepo({
      gamesByDay: async () => [],
      periodAggregate: async () => empty,
      signupsByDay: async () => [],
      todayPuzzle: async () => null,
    });
    const overview = await new AnalyticsService(repo, now).overview({ days: 7, includeDemo: false });
    expect(overview.kpis.winRate.value).toBeNull();
    expect(overview.todayCase).toBeNull();
    expect(overview.series.every((p) => p.gamesPlayed === 0)).toBe(true);
  });

  it("builds users with growth, streaks and a display-name fallback", async () => {
    const { repo } = fakeRepo();
    const users = await new AnalyticsService(repo, now).users({ days: 7, includeDemo: false });
    expect(users.totals.verifiedRate).toBe(0.4);
    expect(users.accountGrowth.at(-1)?.total).toBe(10);
    expect(users.topPlayers[0]).toMatchObject({ displayName: "Anonymous detective", currentStreak: 2 });
    expect(users.topPlayers[0]).not.toHaveProperty("email");
    expect(users.streakBuckets.find((b) => b.label === "2")?.count).toBe(1);
  });

  it("flags puzzles", async () => {
    const { repo } = fakeRepo();
    const puzzles = await new AnalyticsService(repo, now).puzzles({ days: 30, includeDemo: false });
    expect(puzzles.items[0]).toMatchObject({ date: "2026-11-30", winRate: 0.95, flag: "too_easy" });
  });

  it("builds gameplay histograms with stable shapes", async () => {
    const { repo } = fakeRepo();
    const gameplay = await new AnalyticsService(repo, now).gameplay({ days: 30, includeDemo: false });
    expect(gameplay.guessBuckets).toHaveLength(9);
    expect(gameplay.durationBuckets).toHaveLength(9);
    expect(gameplay.accuracyBuckets).toHaveLength(10);
    expect(gameplay.guessBuckets[0]).toEqual({ label: "≤10", count: 2 });
  });
});
