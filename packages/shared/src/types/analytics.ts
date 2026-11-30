/** Admin analytics DTOs (Phase 1: computed from GameResult, PuzzleStats, User, Session). */

export const ANALYTICS_RANGE_DAYS = [1, 7, 30, 90] as const;
export type AnalyticsRangeDays = (typeof ANALYTICS_RANGE_DAYS)[number];

export interface AnalyticsRange {
  /** Inclusive first UTC day, YYYY-MM-DD. */
  from: string;
  /** Inclusive last UTC day, YYYY-MM-DD. */
  to: string;
  days: number;
}

export interface AnalyticsMeta {
  generatedAt: string;
  range: AnalyticsRange;
  includeDemo: boolean;
}

export interface AnalyticsKpi {
  value: number | null;
  /** Same metric over the immediately preceding period of equal length. */
  previous: number | null;
}

export interface AnalyticsDayPoint {
  day: string;
  gamesPlayed: number;
  gamesWon: number;
  gamesGaveUp: number;
  activePlayers: number;
  signups: number;
}

export interface AnalyticsTodayCase {
  puzzleId: string;
  puzzleNumber: number;
  date: string;
  /** Admin-only: the dashboard is the one place the answer is shown. */
  title: string;
  plays: number;
  wins: number;
  winRate: number | null;
  medianDurationMs: number | null;
}

export interface AnalyticsOverview extends AnalyticsMeta {
  kpis: {
    gamesPlayed: AnalyticsKpi;
    gamesWon: AnalyticsKpi;
    winRate: AnalyticsKpi;
    medianSolveMs: AnalyticsKpi;
    activePlayers: AnalyticsKpi;
    newSignups: AnalyticsKpi;
    returningPlayers: AnalyticsKpi;
  };
  series: AnalyticsDayPoint[];
  todayCase: AnalyticsTodayCase | null;
}

export interface AnalyticsBucket {
  label: string;
  count: number;
}

export interface AnalyticsModePoint {
  day: string;
  daily: number;
  archive: number;
}

export interface AnalyticsGameplay extends AnalyticsMeta {
  modeSeries: AnalyticsModePoint[];
  outcomeSeries: Array<{ day: string; won: number; gaveUp: number }>;
  guessBuckets: AnalyticsBucket[];
  durationBuckets: AnalyticsBucket[];
  accuracyBuckets: AnalyticsBucket[];
  guessesToSolve: { median: number | null; p90: number | null };
  solveTimeMs: { median: number | null; p90: number | null };
  bySource: Array<{
    source: "DAILY" | "ARCHIVE";
    games: number;
    winRate: number | null;
    medianDurationMs: number | null;
  }>;
  loggedInWinShare: number | null;
}

export interface AnalyticsUsers extends AnalyticsMeta {
  signupSeries: Array<{ day: string; password: number; google: number }>;
  totals: {
    users: number;
    verifiedUsers: number;
    verifiedRate: number | null;
    signupsInRange: number;
  };
  activeSeries: Array<{ day: string; dau: number; wau: number; mau: number }>;
  stickiness: number | null;
  daysPlayedBuckets: AnalyticsBucket[];
  streakBuckets: AnalyticsBucket[];
  accountGrowth: Array<{ day: string; total: number }>;
  topPlayers: Array<{
    displayName: string;
    wins: number;
    games: number;
    currentStreak: number;
    lastPlayedAt: string;
  }>;
}

export type AnalyticsPuzzleFlag = "too_easy" | "too_hard" | "ok" | "low_data";

export interface AnalyticsPuzzleRow {
  puzzleId: string;
  puzzleNumber: number;
  date: string | null;
  title: string;
  plays: number;
  winRate: number | null;
  giveUpRate: number | null;
  medianDurationMs: number | null;
  medianGuessCount: number | null;
  flag: AnalyticsPuzzleFlag;
}

export interface AnalyticsPuzzles extends AnalyticsMeta {
  items: AnalyticsPuzzleRow[];
}
