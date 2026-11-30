import { describe, expect, it } from "vitest";
import {
  classifyPuzzle,
  computeActiveSeries,
  computeStickiness,
  currentStreak,
  daysPlayedBucketIndex,
  fillDays,
  formatSecondsLabel,
  labelsForEdges,
  percentile,
  previousRange,
  ratio,
  resolveRange,
  streakBucketIndex,
  toBuckets,
} from "./analytics.math.js";
import { AnalyticsQuerySchema } from "./analytics.schema.js";

describe("range helpers", () => {
  it("resolves an inclusive UTC range ending today", () => {
    expect(resolveRange(7, new Date("2026-11-30T23:59:00Z"))).toEqual({
      from: "2026-11-24",
      to: "2026-11-30",
      days: 7,
    });
    expect(resolveRange(1, new Date("2026-11-30T00:00:00Z"))).toEqual({
      from: "2026-11-30",
      to: "2026-11-30",
      days: 1,
    });
  });

  it("builds the equal-length previous range", () => {
    const range = resolveRange(7, new Date("2026-11-30T12:00:00Z"));
    expect(previousRange(range)).toEqual({ from: "2026-11-17", to: "2026-11-23", days: 7 });
  });

  it("zero-fills missing days", () => {
    const rows = fillDays({ from: "2026-11-28", to: "2026-11-30" }, [{ day: "2026-11-29", n: 4 }], (day) => ({
      day,
      n: 0,
    }));
    expect(rows).toEqual([
      { day: "2026-11-28", n: 0 },
      { day: "2026-11-29", n: 4 },
      { day: "2026-11-30", n: 0 },
    ]);
  });
});

describe("numeric helpers", () => {
  it("computes ratio safely", () => {
    expect(ratio(1, 4)).toBe(0.25);
    expect(ratio(0, 0)).toBeNull();
  });

  it("interpolates percentiles", () => {
    expect(percentile([], 0.5)).toBeNull();
    expect(percentile([1, 2, 3, 4], 0.5)).toBe(2.5);
    expect(percentile([10], 0.9)).toBe(10);
    expect(percentile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.9)).toBeCloseTo(9.1);
  });

  it("labels histogram buckets", () => {
    expect(labelsForEdges([10, 20, 30])).toEqual(["≤10", "11–20", "21–30", "31+"]);
    expect(labelsForEdges([30, 60, 120], formatSecondsLabel)).toEqual(["≤30s", "31s–1m", "1m1s–2m", "2m1s+"]);
  });

  it("keeps empty buckets", () => {
    expect(toBuckets(["a", "b", "c"], new Map([[1, 5]]))).toEqual([
      { label: "a", count: 0 },
      { label: "b", count: 5 },
      { label: "c", count: 0 },
    ]);
  });
});

describe("puzzle classification", () => {
  it("flags too easy, too hard, ok and low data", () => {
    expect(classifyPuzzle({ plays: 50, winRate: 0.95, medianDurationMs: 60_000 })).toBe("too_easy");
    expect(classifyPuzzle({ plays: 50, winRate: 0.95, medianDurationMs: 600_000 })).toBe("ok");
    expect(classifyPuzzle({ plays: 50, winRate: 0.1, medianDurationMs: null })).toBe("too_hard");
    expect(classifyPuzzle({ plays: 50, winRate: 0.6, medianDurationMs: 300_000 })).toBe("ok");
    expect(classifyPuzzle({ plays: 3, winRate: 1, medianDurationMs: 1000 })).toBe("low_data");
    expect(classifyPuzzle({ plays: 0, winRate: null, medianDurationMs: null })).toBe("low_data");
  });
});

describe("active users and streaks", () => {
  const pairs = [
    { player: "a", day: "2026-11-28" },
    { player: "b", day: "2026-11-28" },
    { player: "a", day: "2026-11-29" },
    { player: "c", day: "2026-11-30" },
    { player: "a", day: "2026-10-31" },
  ];

  it("computes DAU, WAU and MAU", () => {
    const series = computeActiveSeries(pairs, { from: "2026-11-28", to: "2026-11-30" });
    expect(series.map((p) => p.dau)).toEqual([2, 1, 1]);
    expect(series.map((p) => p.wau)).toEqual([2, 2, 3]);
    // 2026-10-31 is exactly 30 days before 2026-11-30, so it falls outside that MAU window.
    expect(series[2]!.mau).toBe(3);
    expect(series[0]!.mau).toBe(2);
  });

  it("computes stickiness as average DAU over final MAU", () => {
    const series = computeActiveSeries(pairs, { from: "2026-11-28", to: "2026-11-30" });
    expect(computeStickiness(series)).toBeCloseTo((4 / 3) / 3);
    expect(computeStickiness([])).toBeNull();
  });

  it("counts a streak that ends today or yesterday", () => {
    const days = ["2026-11-26", "2026-11-27", "2026-11-28"];
    expect(currentStreak(days, "2026-11-28")).toBe(3);
    expect(currentStreak(days, "2026-11-29")).toBe(3);
    expect(currentStreak(days, "2026-11-30")).toBe(0);
    expect(currentStreak([], "2026-11-30")).toBe(0);
  });

  it("buckets streaks and days played", () => {
    expect([1, 2, 3, 6, 7, 13, 14, 29, 30, 99].map(streakBucketIndex)).toEqual([1, 2, 3, 3, 4, 4, 5, 5, 6, 6]);
    expect([1, 2, 3, 4, 5, 9, 10, 19, 20, 30].map(daysPlayedBucketIndex)).toEqual([0, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
  });
});

describe("analytics query schema", () => {
  it("defaults to 30 days without demo accounts", () => {
    expect(AnalyticsQuerySchema.parse({})).toEqual({ days: 30, includeDemo: false });
  });

  it("accepts known ranges and the demo toggle", () => {
    expect(AnalyticsQuerySchema.parse({ days: "7", includeDemo: "true" })).toEqual({
      days: 7,
      includeDemo: true,
    });
  });

  it("rejects unknown ranges and flags", () => {
    expect(AnalyticsQuerySchema.safeParse({ days: "365" }).success).toBe(false);
    expect(AnalyticsQuerySchema.safeParse({ includeDemo: "yes" }).success).toBe(false);
  });
});
