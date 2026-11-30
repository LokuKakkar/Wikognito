import type {
  AnalyticsBucket,
  AnalyticsPuzzleFlag,
  AnalyticsRange,
} from "@redactle/shared";

const DAY_MS = 86_400_000;

export function utcDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(dayKey: string, days: number): string {
  return utcDayKey(new Date(Date.parse(`${dayKey}T00:00:00.000Z`) + days * DAY_MS));
}

/** Inclusive UTC-day range ending today. The daily puzzle changes at UTC midnight, so UTC it is. */
export function resolveRange(days: number, now: Date = new Date()): AnalyticsRange {
  const to = utcDayKey(now);
  return { from: addDays(to, -(days - 1)), to, days };
}

export function previousRange(range: AnalyticsRange): AnalyticsRange {
  return { from: addDays(range.from, -range.days), to: addDays(range.from, -1), days: range.days };
}

export function dayKeysBetween(from: string, to: string): string[] {
  const keys: string[] = [];
  for (let key = from; key <= to; key = addDays(key, 1)) keys.push(key);
  return keys;
}

/** Turn sparse per-day rows into one row per day in the range, zero-filled. */
export function fillDays<T extends { day: string }>(
  range: Pick<AnalyticsRange, "from" | "to">,
  rows: T[],
  empty: (day: string) => T,
): T[] {
  const byDay = new Map(rows.map((row) => [row.day, row]));
  return dayKeysBetween(range.from, range.to).map((day) => byDay.get(day) ?? empty(day));
}

export function ratio(numerator: number, denominator: number): number | null {
  return denominator > 0 ? numerator / denominator : null;
}

/** Linear-interpolated percentile (same method as Postgres percentile_cont). */
export function percentile(values: number[], p: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const rank = (sorted.length - 1) * p;
  const lower = Math.floor(rank);
  const upper = Math.ceil(rank);
  const value = sorted[lower]! + (sorted[upper]! - sorted[lower]!) * (rank - lower);
  return value;
}

/**
 * Fold bucket indexes from SQL (index into `labels`) into labelled buckets,
 * keeping empty buckets so histograms always have the same shape.
 */
export function toBuckets(labels: string[], counts: Map<number, number>): AnalyticsBucket[] {
  return labels.map((label, index) => ({ label, count: counts.get(index) ?? 0 }));
}

/** Upper-inclusive edges → labels like "≤10", "11–20", "200+". */
export function labelsForEdges(edges: number[], format: (n: number) => string = String): string[] {
  const labels: string[] = [];
  edges.forEach((edge, i) => {
    if (i === 0) labels.push(`≤${format(edge)}`);
    else labels.push(`${format(edges[i - 1]! + 1)}–${format(edge)}`);
  });
  labels.push(`${format(edges[edges.length - 1]! + 1)}+`);
  return labels;
}

export function formatSecondsLabel(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds % 60 === 0) return `${seconds / 60}m`;
  return `${Math.floor(seconds / 60)}m${seconds % 60}s`;
}

export interface PuzzleFlagInput {
  plays: number;
  winRate: number | null;
  medianDurationMs: number | null;
}

export const MIN_PLAYS_FOR_FLAG = 10;
const EASY_WIN_RATE = 0.9;
const EASY_MEDIAN_MS = 2 * 60_000;
const HARD_WIN_RATE = 0.2;

/** Editorial hint: too easy (>90% solved, quickly) or too hard (<20% solved). */
export function classifyPuzzle(input: PuzzleFlagInput): AnalyticsPuzzleFlag {
  if (input.plays < MIN_PLAYS_FOR_FLAG || input.winRate === null) return "low_data";
  if (
    input.winRate > EASY_WIN_RATE &&
    input.medianDurationMs !== null &&
    input.medianDurationMs <= EASY_MEDIAN_MS
  ) {
    return "too_easy";
  }
  if (input.winRate < HARD_WIN_RATE) return "too_hard";
  return "ok";
}

export interface PlayerDay {
  player: string;
  day: string;
}

export interface ActivePoint {
  day: string;
  dau: number;
  wau: number;
  mau: number;
}

/** DAU/WAU/MAU for each day in range, from distinct (player, day) pairs. */
export function computeActiveSeries(
  pairs: PlayerDay[],
  range: Pick<AnalyticsRange, "from" | "to">,
): ActivePoint[] {
  const playersByDay = new Map<string, Set<string>>();
  for (const { player, day } of pairs) {
    const set = playersByDay.get(day) ?? new Set<string>();
    set.add(player);
    playersByDay.set(day, set);
  }
  const unionOver = (endDay: string, windowDays: number): number => {
    const union = new Set<string>();
    for (let i = 0; i < windowDays; i += 1) {
      const set = playersByDay.get(addDays(endDay, -i));
      if (set) for (const player of set) union.add(player);
    }
    return union.size;
  };
  return dayKeysBetween(range.from, range.to).map((day) => ({
    day,
    dau: playersByDay.get(day)?.size ?? 0,
    wau: unionOver(day, 7),
    mau: unionOver(day, 30),
  }));
}

/** DAU/MAU: average daily actives over the range divided by MAU on the last day. */
export function computeStickiness(series: ActivePoint[]): number | null {
  const last = series[series.length - 1];
  if (!last || last.mau === 0) return null;
  const averageDau = series.reduce((sum, point) => sum + point.dau, 0) / series.length;
  return Math.min(1, averageDau / last.mau);
}

/** Current streak: consecutive played days ending today or yesterday (so it survives until midnight). */
export function currentStreak(playedDays: Iterable<string>, today: string): number {
  const played = new Set(playedDays);
  let cursor = played.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (played.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export const STREAK_LABELS = ["0", "1", "2", "3–6", "7–13", "14–29", "30+"];

export function streakBucketIndex(streak: number): number {
  if (streak <= 2) return streak;
  if (streak <= 6) return 3;
  if (streak <= 13) return 4;
  if (streak <= 29) return 5;
  return 6;
}

export const DAYS_PLAYED_LABELS = ["1", "2", "3–4", "5–9", "10–19", "20+"];

export function daysPlayedBucketIndex(days: number): number {
  if (days <= 2) return Math.max(0, days - 1);
  if (days <= 4) return 2;
  if (days <= 9) return 3;
  if (days <= 19) return 4;
  return 5;
}
