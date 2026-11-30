import { Prisma, type PrismaClient } from "@prisma/client";

/** Demo/crowd accounts are the seeded `crowd-*` users (see modules/crowd). */
export const DEMO_USER_PREFIX = "crowd-";

export interface WindowFilter {
  /** Inclusive start (UTC midnight). */
  from: Date;
  /** Exclusive end (UTC midnight of the day after the last day). */
  toExclusive: Date;
  includeDemo: boolean;
}

export interface DayGameRow {
  day: string;
  games: number;
  won: number;
  gaveUp: number;
  players: number;
  daily: number;
  archive: number;
}

export interface PeriodAggregate {
  games: number;
  won: number;
  players: number;
  returning: number;
  medianSolveMs: number | null;
  p90SolveMs: number | null;
  medianSolveGuesses: number | null;
  p90SolveGuesses: number | null;
  loggedInWins: number;
}

export interface SourceRow {
  source: "DAILY" | "ARCHIVE";
  games: number;
  won: number;
  medianDurationMs: number | null;
}

export interface PuzzleAggregateRow {
  puzzleId: string;
  puzzleNumber: number;
  date: Date | null;
  title: string;
  plays: number;
  won: number;
  gaveUp: number;
  medianDurationMs: number | null;
  medianGuessCount: number | null;
}

export interface TopPlayerRow {
  userId: string;
  displayName: string | null;
  wins: number;
  games: number;
  lastPlayedAt: Date;
}

const num = (value: unknown): number => (value === null || value === undefined ? 0 : Number(value));
const numOrNull = (value: unknown): number | null =>
  value === null || value === undefined ? null : Number(value);

export class AnalyticsRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private gameFilter(filter: WindowFilter): Prisma.Sql {
    const demo = filter.includeDemo
      ? Prisma.empty
      : Prisma.sql`AND (g."userId" IS NULL OR g."userId" NOT LIKE ${`${DEMO_USER_PREFIX}%`})`;
    return Prisma.sql`g."completedAt" >= ${filter.from} AND g."completedAt" < ${filter.toExclusive} ${demo}`;
  }

  private userFilter(filter: WindowFilter, column: string): Prisma.Sql {
    return filter.includeDemo
      ? Prisma.sql`TRUE`
      : Prisma.sql`${Prisma.raw(column)} NOT LIKE ${`${DEMO_USER_PREFIX}%`}`;
  }

  async gamesByDay(filter: WindowFilter): Promise<DayGameRow[]> {
    const rows = await this.prisma.$queryRaw<Array<Record<string, unknown>>>`
      SELECT to_char(g."completedAt", 'YYYY-MM-DD') AS day,
             COUNT(*)::int AS games,
             COUNT(*) FILTER (WHERE g.won)::int AS won,
             COUNT(*) FILTER (WHERE NOT g.won)::int AS gave_up,
             COUNT(DISTINCT COALESCE(g."userId", g."sessionId"))::int AS players,
             COUNT(*) FILTER (WHERE g.source = 'DAILY')::int AS daily,
             COUNT(*) FILTER (WHERE g.source = 'ARCHIVE')::int AS archive
      FROM "GameResult" g
      WHERE ${this.gameFilter(filter)}
      GROUP BY 1
      ORDER BY 1`;
    return rows.map((row) => ({
      day: String(row.day),
      games: num(row.games),
      won: num(row.won),
      gaveUp: num(row.gave_up),
      players: num(row.players),
      daily: num(row.daily),
      archive: num(row.archive),
    }));
  }

  async periodAggregate(filter: WindowFilter): Promise<PeriodAggregate> {
    const [row] = await this.prisma.$queryRaw<Array<Record<string, unknown>>>`
      SELECT COUNT(*)::int AS games,
             COUNT(*) FILTER (WHERE g.won)::int AS won,
             COUNT(DISTINCT COALESCE(g."userId", g."sessionId"))::int AS players,
             COUNT(*) FILTER (WHERE g.won AND g."userId" IS NOT NULL)::int AS logged_in_wins,
             percentile_cont(0.5) WITHIN GROUP (ORDER BY g."durationMs") FILTER (WHERE g.won) AS median_ms,
             percentile_cont(0.9) WITHIN GROUP (ORDER BY g."durationMs") FILTER (WHERE g.won) AS p90_ms,
             percentile_cont(0.5) WITHIN GROUP (ORDER BY g."guessCount") FILTER (WHERE g.won) AS median_guesses,
             percentile_cont(0.9) WITHIN GROUP (ORDER BY g."guessCount") FILTER (WHERE g.won) AS p90_guesses
      FROM "GameResult" g
      WHERE ${this.gameFilter(filter)}`;
    const [returning] = await this.prisma.$queryRaw<Array<{ count: number }>>`
      SELECT COUNT(*)::int AS count FROM (
        SELECT COALESCE(g."userId", g."sessionId") AS player
        FROM "GameResult" g
        WHERE ${this.gameFilter(filter)}
        GROUP BY 1
        HAVING COUNT(DISTINCT to_char(g."completedAt", 'YYYY-MM-DD')) >= 2
      ) t`;
    return {
      games: num(row?.games),
      won: num(row?.won),
      players: num(row?.players),
      returning: num(returning?.count),
      loggedInWins: num(row?.logged_in_wins),
      medianSolveMs: numOrNull(row?.median_ms),
      p90SolveMs: numOrNull(row?.p90_ms),
      medianSolveGuesses: numOrNull(row?.median_guesses),
      p90SolveGuesses: numOrNull(row?.p90_guesses),
    };
  }

  async signupsByDay(
    filter: WindowFilter,
  ): Promise<Array<{ day: string; password: number; google: number }>> {
    const rows = await this.prisma.$queryRaw<Array<Record<string, unknown>>>`
      SELECT to_char(u."createdAt", 'YYYY-MM-DD') AS day,
             COUNT(*) FILTER (WHERE g.has_google)::int AS google,
             COUNT(*) FILTER (WHERE NOT g.has_google)::int AS password
      FROM "User" u
      CROSS JOIN LATERAL (
        SELECT EXISTS (
          SELECT 1 FROM "AuthIdentity" i WHERE i."userId" = u.id AND i.provider = 'GOOGLE'
        ) AS has_google
      ) g
      WHERE u."createdAt" >= ${filter.from} AND u."createdAt" < ${filter.toExclusive}
        AND ${this.userFilter(filter, 'u.id')}
      GROUP BY 1
      ORDER BY 1`;
    return rows.map((row) => ({
      day: String(row.day),
      password: num(row.password),
      google: num(row.google),
    }));
  }

  async userTotals(filter: WindowFilter): Promise<{ users: number; verified: number }> {
    const [row] = await this.prisma.$queryRaw<Array<Record<string, unknown>>>`
      SELECT COUNT(*)::int AS users,
             COUNT(*) FILTER (WHERE u."emailVerifiedAt" IS NOT NULL)::int AS verified
      FROM "User" u
      WHERE ${this.userFilter(filter, 'u.id')}`;
    return { users: num(row?.users), verified: num(row?.verified) };
  }

  async usersCreatedBefore(date: Date, filter: WindowFilter): Promise<number> {
    const [row] = await this.prisma.$queryRaw<Array<{ count: number }>>`
      SELECT COUNT(*)::int AS count FROM "User" u
      WHERE u."createdAt" < ${date} AND ${this.userFilter(filter, 'u.id')}`;
    return num(row?.count);
  }

  /** Distinct (player, UTC day) pairs: the raw material for DAU/WAU/MAU, frequency and streaks. */
  async playerDays(filter: WindowFilter): Promise<Array<{ player: string; day: string }>> {
    const rows = await this.prisma.$queryRaw<Array<{ player: string; day: string }>>`
      SELECT DISTINCT COALESCE(g."userId", g."sessionId") AS player,
                      to_char(g."completedAt", 'YYYY-MM-DD') AS day
      FROM "GameResult" g
      WHERE ${this.gameFilter(filter)}`;
    return rows;
  }

  async bySource(filter: WindowFilter): Promise<SourceRow[]> {
    const rows = await this.prisma.$queryRaw<Array<Record<string, unknown>>>`
      SELECT g.source::text AS source,
             COUNT(*)::int AS games,
             COUNT(*) FILTER (WHERE g.won)::int AS won,
             percentile_cont(0.5) WITHIN GROUP (ORDER BY g."durationMs") FILTER (WHERE g.won) AS median_ms
      FROM "GameResult" g
      WHERE ${this.gameFilter(filter)}
      GROUP BY 1
      ORDER BY 1`;
    return rows.map((row) => ({
      source: row.source as "DAILY" | "ARCHIVE",
      games: num(row.games),
      won: num(row.won),
      medianDurationMs: numOrNull(row.median_ms),
    }));
  }

  /**
   * Histogram of a won-game column. `edges` are upper-inclusive bucket edges, so the SQL returns
   * bucket indexes 0..edges.length (the last one is the open-ended top bucket).
   * Column and edges are code constants, never user input.
   */
  async wonHistogram(
    filter: WindowFilter,
    column: "durationMs" | "guessCount",
    edges: number[],
  ): Promise<Map<number, number>> {
    const col = Prisma.raw(`g."${column}"`);
    const cases = edges.map((edge, i) => `WHEN ${col.sql} <= ${Number(edge)} THEN ${i}`).join(" ");
    const bucket = Prisma.raw(`CASE ${cases} ELSE ${edges.length} END`);
    const rows = await this.prisma.$queryRaw<Array<{ bucket: number; count: number }>>`
      SELECT ${bucket}::int AS bucket, COUNT(*)::int AS count
      FROM "GameResult" g
      WHERE ${this.gameFilter(filter)} AND g.won
      GROUP BY 1`;
    return new Map(rows.map((row) => [num(row.bucket), num(row.count)]));
  }

  /** Hit-guess ratio in ten 10% buckets (index 9 includes 100%). */
  async accuracyHistogram(filter: WindowFilter): Promise<Map<number, number>> {
    const rows = await this.prisma.$queryRaw<Array<{ bucket: number; count: number }>>`
      SELECT LEAST(FLOOR(g."hitGuessCount"::float / g."guessCount" * 10), 9)::int AS bucket,
             COUNT(*)::int AS count
      FROM "GameResult" g
      WHERE ${this.gameFilter(filter)} AND g."hitGuessCount" IS NOT NULL AND g."guessCount" > 0
      GROUP BY 1`;
    return new Map(rows.map((row) => [num(row.bucket), num(row.count)]));
  }

  async puzzleAggregates(filter: WindowFilter, limit: number): Promise<PuzzleAggregateRow[]> {
    const rows = await this.prisma.$queryRaw<Array<Record<string, unknown>>>`
      SELECT p.id AS puzzle_id,
             p."puzzleNumber" AS puzzle_number,
             d.date AS date,
             p.title AS title,
             COUNT(*)::int AS plays,
             COUNT(*) FILTER (WHERE g.won)::int AS won,
             COUNT(*) FILTER (WHERE NOT g.won)::int AS gave_up,
             percentile_cont(0.5) WITHIN GROUP (ORDER BY g."durationMs") FILTER (WHERE g.won) AS median_ms,
             percentile_cont(0.5) WITHIN GROUP (ORDER BY g."guessCount") FILTER (WHERE g.won) AS median_guesses
      FROM "GameResult" g
      JOIN "Puzzle" p ON p.id = g."puzzleId"
      LEFT JOIN "DailyPuzzle" d ON d."puzzleId" = p.id
      WHERE ${this.gameFilter(filter)}
      GROUP BY p.id, p."puzzleNumber", d.date, p.title
      ORDER BY d.date DESC NULLS LAST, p."puzzleNumber" DESC
      LIMIT ${limit}`;
    return rows.map((row) => ({
      puzzleId: String(row.puzzle_id),
      puzzleNumber: num(row.puzzle_number),
      date: row.date instanceof Date ? row.date : null,
      title: String(row.title),
      plays: num(row.plays),
      won: num(row.won),
      gaveUp: num(row.gave_up),
      medianDurationMs: numOrNull(row.median_ms),
      medianGuessCount: numOrNull(row.median_guesses),
    }));
  }

  async todayPuzzle(
    day: Date,
  ): Promise<{ puzzleId: string; puzzleNumber: number; title: string } | null> {
    const row = await this.prisma.dailyPuzzle.findUnique({
      where: { date: day },
      select: { puzzle: { select: { id: true, puzzleNumber: true, title: true } } },
    });
    return row
      ? { puzzleId: row.puzzle.id, puzzleNumber: row.puzzle.puzzleNumber, title: row.puzzle.title }
      : null;
  }

  async puzzlePeriod(
    filter: WindowFilter,
    puzzleId: string,
  ): Promise<{ plays: number; won: number; medianDurationMs: number | null }> {
    const [row] = await this.prisma.$queryRaw<Array<Record<string, unknown>>>`
      SELECT COUNT(*)::int AS plays,
             COUNT(*) FILTER (WHERE g.won)::int AS won,
             percentile_cont(0.5) WITHIN GROUP (ORDER BY g."durationMs") FILTER (WHERE g.won) AS median_ms
      FROM "GameResult" g
      WHERE ${this.gameFilter(filter)} AND g."puzzleId" = ${puzzleId}`;
    return {
      plays: num(row?.plays),
      won: num(row?.won),
      medianDurationMs: numOrNull(row?.median_ms),
    };
  }

  async topPlayers(filter: WindowFilter, limit: number): Promise<TopPlayerRow[]> {
    const rows = await this.prisma.$queryRaw<Array<Record<string, unknown>>>`
      SELECT g."userId" AS user_id,
             u."displayName" AS display_name,
             COUNT(*) FILTER (WHERE g.won)::int AS wins,
             COUNT(*)::int AS games,
             MAX(g."completedAt") AS last_played
      FROM "GameResult" g
      JOIN "User" u ON u.id = g."userId"
      WHERE ${this.gameFilter(filter)} AND g."userId" IS NOT NULL
      GROUP BY g."userId", u."displayName"
      ORDER BY wins DESC, games DESC
      LIMIT ${limit}`;
    return rows.map((row) => ({
      userId: String(row.user_id),
      displayName: row.display_name === null ? null : String(row.display_name),
      wins: num(row.wins),
      games: num(row.games),
      lastPlayedAt: row.last_played as Date,
    }));
  }
}
