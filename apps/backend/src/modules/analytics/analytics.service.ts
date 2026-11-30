import type {
  AnalyticsGameplay,
  AnalyticsKpi,
  AnalyticsMeta,
  AnalyticsOverview,
  AnalyticsPuzzles,
  AnalyticsRange,
  AnalyticsUsers,
} from "@redactle/shared";
import {
  DAYS_PLAYED_LABELS,
  STREAK_LABELS,
  addDays,
  classifyPuzzle,
  computeActiveSeries,
  computeStickiness,
  currentStreak,
  daysPlayedBucketIndex,
  fillDays,
  formatSecondsLabel,
  labelsForEdges,
  previousRange,
  ratio,
  resolveRange,
  streakBucketIndex,
  toBuckets,
  utcDayKey,
} from "./analytics.math.js";
import type { AnalyticsRepository, PeriodAggregate, WindowFilter } from "./analytics.repository.js";

export interface AnalyticsQuery {
  days: number;
  includeDemo: boolean;
}

const GUESS_EDGES = [10, 20, 30, 50, 75, 100, 150, 200];
const DURATION_EDGES_SECONDS = [30, 60, 120, 300, 600, 1200, 1800, 3600];
const ACCURACY_LABELS = Array.from({ length: 10 }, (_, i) => `${i * 10}–${(i + 1) * 10}%`);
const TOP_PLAYERS = 10;
const PUZZLE_ROWS = 120;
const STREAK_LOOKBACK_DAYS = 120;

function windowFor(range: AnalyticsRange, includeDemo: boolean): WindowFilter {
  return {
    from: new Date(`${range.from}T00:00:00.000Z`),
    toExclusive: new Date(`${addDays(range.to, 1)}T00:00:00.000Z`),
    includeDemo,
  };
}

function kpi(value: number | null, previous: number | null): AnalyticsKpi {
  return { value, previous };
}

export class AnalyticsService {
  constructor(
    private readonly repo: AnalyticsRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  private meta(query: AnalyticsQuery): { meta: AnalyticsMeta; range: AnalyticsRange } {
    const now = this.now();
    const range = resolveRange(query.days, now);
    return {
      range,
      meta: { generatedAt: now.toISOString(), range, includeDemo: query.includeDemo },
    };
  }

  async overview(query: AnalyticsQuery): Promise<AnalyticsOverview> {
    const { meta, range } = this.meta(query);
    const prev = previousRange(range);
    const current = windowFor(range, query.includeDemo);
    const before = windowFor(prev, query.includeDemo);

    const [days, now, prior, signups, priorSignups, today] = await Promise.all([
      this.repo.gamesByDay(current),
      this.repo.periodAggregate(current),
      this.repo.periodAggregate(before),
      this.repo.signupsByDay(current),
      this.repo.signupsByDay(before),
      this.todayCase(query.includeDemo),
    ]);

    const signupByDay = new Map(signups.map((row) => [row.day, row.google + row.password]));
    const series = fillDays(
      range,
      days.map((row) => ({
        day: row.day,
        gamesPlayed: row.games,
        gamesWon: row.won,
        gamesGaveUp: row.gaveUp,
        activePlayers: row.players,
        signups: 0,
      })),
      (day) => ({ day, gamesPlayed: 0, gamesWon: 0, gamesGaveUp: 0, activePlayers: 0, signups: 0 }),
    ).map((point) => ({ ...point, signups: signupByDay.get(point.day) ?? 0 }));

    const sumSignups = (rows: typeof signups) =>
      rows.reduce((sum, row) => sum + row.google + row.password, 0);

    return {
      ...meta,
      kpis: {
        gamesPlayed: kpi(now.games, prior.games),
        gamesWon: kpi(now.won, prior.won),
        winRate: kpi(ratio(now.won, now.games), ratio(prior.won, prior.games)),
        medianSolveMs: kpi(now.medianSolveMs, prior.medianSolveMs),
        activePlayers: kpi(now.players, prior.players),
        newSignups: kpi(sumSignups(signups), sumSignups(priorSignups)),
        returningPlayers: kpi(now.returning, prior.returning),
      },
      series,
      todayCase: today,
    };
  }

  private async todayCase(includeDemo: boolean): Promise<AnalyticsOverview["todayCase"]> {
    const today = utcDayKey(this.now());
    const puzzle = await this.repo.todayPuzzle(new Date(`${today}T00:00:00.000Z`));
    if (!puzzle) return null;
    const filter = windowFor({ from: today, to: today, days: 1 }, includeDemo);
    const stats = await this.repo.puzzlePeriod(filter, puzzle.puzzleId);
    return {
      puzzleId: puzzle.puzzleId,
      puzzleNumber: puzzle.puzzleNumber,
      date: today,
      title: puzzle.title,
      plays: stats.plays,
      wins: stats.won,
      winRate: ratio(stats.won, stats.plays),
      medianDurationMs: stats.medianDurationMs,
    };
  }

  async gameplay(query: AnalyticsQuery): Promise<AnalyticsGameplay> {
    const { meta, range } = this.meta(query);
    const filter = windowFor(range, query.includeDemo);
    const durationEdgesMs = DURATION_EDGES_SECONDS.map((s) => s * 1000);

    const [days, period, sources, guesses, durations, accuracy] = await Promise.all([
      this.repo.gamesByDay(filter),
      this.repo.periodAggregate(filter),
      this.repo.bySource(filter),
      this.repo.wonHistogram(filter, "guessCount", GUESS_EDGES),
      this.repo.wonHistogram(filter, "durationMs", durationEdgesMs),
      this.repo.accuracyHistogram(filter),
    ]);

    return {
      ...meta,
      modeSeries: fillDays(
        range,
        days.map((d) => ({ day: d.day, daily: d.daily, archive: d.archive })),
        (day) => ({ day, daily: 0, archive: 0 }),
      ),
      outcomeSeries: fillDays(
        range,
        days.map((d) => ({ day: d.day, won: d.won, gaveUp: d.gaveUp })),
        (day) => ({ day, won: 0, gaveUp: 0 }),
      ),
      guessBuckets: toBuckets(labelsForEdges(GUESS_EDGES), guesses),
      durationBuckets: toBuckets(
        labelsForEdges(DURATION_EDGES_SECONDS, formatSecondsLabel),
        durations,
      ),
      accuracyBuckets: toBuckets(ACCURACY_LABELS, accuracy),
      guessesToSolve: { median: period.medianSolveGuesses, p90: period.p90SolveGuesses },
      solveTimeMs: { median: period.medianSolveMs, p90: period.p90SolveMs },
      bySource: sources.map((row) => ({
        source: row.source,
        games: row.games,
        winRate: ratio(row.won, row.games),
        medianDurationMs: row.medianDurationMs,
      })),
      loggedInWinShare: ratio(period.loggedInWins, period.won),
    };
  }

  async users(query: AnalyticsQuery): Promise<AnalyticsUsers> {
    const { meta, range } = this.meta(query);
    const filter = windowFor(range, query.includeDemo);
    // MAU needs 29 extra days of history before the range; streaks need a longer lookback.
    const lookbackFrom = addDays(range.to, -(Math.max(STREAK_LOOKBACK_DAYS, range.days + 29) - 1));
    const lookback = windowFor({ from: lookbackFrom, to: range.to, days: 0 }, query.includeDemo);

    const [signups, totals, before, pairs, top] = await Promise.all([
      this.repo.signupsByDay(filter),
      this.repo.userTotals(filter),
      this.repo.usersCreatedBefore(filter.from, filter),
      this.repo.playerDays(lookback),
      this.repo.topPlayers(filter, TOP_PLAYERS),
    ]);

    const signupSeries = fillDays(range, signups, (day) => ({ day, password: 0, google: 0 }));
    let running = before;
    const accountGrowth = signupSeries.map((point) => {
      running += point.password + point.google;
      return { day: point.day, total: running };
    });

    const activeSeries = computeActiveSeries(pairs, range);

    // Frequency: days played in the 30 days ending on the last day of the range.
    const frequencyStart = addDays(range.to, -29);
    const daysByPlayer = new Map<string, Set<string>>();
    // Streaks: one day-set per logged-in-or-anonymous player over the lookback window.
    const allDaysByPlayer = new Map<string, Set<string>>();
    for (const { player, day } of pairs) {
      const all = allDaysByPlayer.get(player) ?? new Set<string>();
      all.add(day);
      allDaysByPlayer.set(player, all);
      if (day >= frequencyStart) {
        const set = daysByPlayer.get(player) ?? new Set<string>();
        set.add(day);
        daysByPlayer.set(player, set);
      }
    }

    const daysPlayed = new Map<number, number>();
    for (const set of daysByPlayer.values()) {
      const index = daysPlayedBucketIndex(set.size);
      daysPlayed.set(index, (daysPlayed.get(index) ?? 0) + 1);
    }
    const streaks = new Map<number, number>();
    const streakOf = new Map<string, number>();
    for (const [player, set] of allDaysByPlayer) {
      const streak = currentStreak(set, range.to);
      streakOf.set(player, streak);
      if (streak > 0) {
        const index = streakBucketIndex(streak);
        streaks.set(index, (streaks.get(index) ?? 0) + 1);
      }
    }

    return {
      ...meta,
      signupSeries,
      totals: {
        users: totals.users,
        verifiedUsers: totals.verified,
        verifiedRate: ratio(totals.verified, totals.users),
        signupsInRange: signupSeries.reduce((s, p) => s + p.password + p.google, 0),
      },
      activeSeries: activeSeries.filter((p) => p.day >= range.from),
      stickiness: computeStickiness(activeSeries.filter((p) => p.day >= range.from)),
      daysPlayedBuckets: toBuckets(DAYS_PLAYED_LABELS, daysPlayed),
      streakBuckets: toBuckets(STREAK_LABELS, streaks).slice(1),
      accountGrowth,
      topPlayers: top.map((row) => ({
        // Display names only: no emails in aggregate pages.
        displayName: row.displayName?.trim() || "Anonymous detective",
        wins: row.wins,
        games: row.games,
        currentStreak: streakOf.get(row.userId) ?? 0,
        lastPlayedAt: row.lastPlayedAt.toISOString(),
      })),
    };
  }

  async puzzles(query: AnalyticsQuery): Promise<AnalyticsPuzzles> {
    const { meta, range } = this.meta(query);
    const rows = await this.repo.puzzleAggregates(windowFor(range, query.includeDemo), PUZZLE_ROWS);
    return {
      ...meta,
      items: rows.map((row) => {
        const winRate = ratio(row.won, row.plays);
        return {
          puzzleId: row.puzzleId,
          puzzleNumber: row.puzzleNumber,
          date: row.date ? utcDayKey(row.date) : null,
          title: row.title,
          plays: row.plays,
          winRate,
          giveUpRate: ratio(row.gaveUp, row.plays),
          medianDurationMs: row.medianDurationMs,
          medianGuessCount: row.medianGuessCount,
          flag: classifyPuzzle({
            plays: row.plays,
            winRate,
            medianDurationMs: row.medianDurationMs,
          }),
        };
      }),
    };
  }
}

export type { PeriodAggregate };
