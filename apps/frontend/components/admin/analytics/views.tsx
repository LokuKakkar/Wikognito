"use client";

import { useMemo, useState } from "react";
import type {
  AnalyticsGameplay,
  AnalyticsOverview,
  AnalyticsPuzzleFlag,
  AnalyticsPuzzles,
  AnalyticsUsers,
} from "@redactle/shared";
import { BarList, ChartFrame, Histogram, LineChart } from "./charts";
import { KpiTile } from "./KpiTile";
import { formatCount, formatDay, formatDuration, formatNumber, formatPercent } from "./format";

/** One colour per metric, on every page (see globals.css --an-*). */
const COLOR = {
  games: "var(--an-games)",
  wins: "var(--an-wins)",
  players: "var(--an-players)",
  signups: "var(--an-signups)",
  muted: "var(--an-muted)",
};

export function OverviewView({ data }: { data: AnalyticsOverview }) {
  const { kpis, series, todayCase } = data;
  const days = series.map((p) => p.day);
  const empty = kpis.gamesPlayed.value === 0;
  return (
    <>
      <div className="an-kpis">
        <KpiTile label="Games played" hint="Finished games (won or gave up)." kpi={kpis.gamesPlayed} format={formatCount} />
        <KpiTile label="Games solved" hint="Games finished with a win." kpi={kpis.gamesWon} format={formatCount} />
        <KpiTile label="Win rate" hint="Solved ÷ finished games. Abandoned games are not stored, so they are not counted." kpi={kpis.winRate} format={(v) => formatPercent(v)} />
        <KpiTile label="Median solve time" hint="Median duration of won games." kpi={kpis.medianSolveMs} format={formatDuration} lowerIsBetter />
        <KpiTile label="Active players" hint="Distinct signed-in users or browser sessions with a finished game." kpi={kpis.activePlayers} format={formatCount} />
        <KpiTile label="New signups" hint="Accounts created in the period." kpi={kpis.newSignups} format={formatCount} />
        <KpiTile label="Returning players" hint="Players with a finished game on 2+ different UTC days in this period." kpi={kpis.returningPlayers} format={formatCount} />
      </div>

      <ChartFrame
        copy={{
          question: "Are people playing and finishing cases?",
          description: "Finished games and solved games per day, UTC.",
          goodLooksLike: "Solved tracks played with a steady gap; spikes follow a share or a post.",
          actionIfBad: "A falling line with flat signups usually means traffic dropped; check where you last posted.",
        }}
        empty={empty && series.every((p) => p.signups === 0)}
        csv={{
          filename: "overview.csv",
          headers: ["day", "games", "solved", "gave_up", "active_players", "signups"],
          rows: series.map((p) => [p.day, p.gamesPlayed, p.gamesWon, p.gamesGaveUp, p.activePlayers, p.signups]),
        }}
      >
        <LineChart
          days={days}
          series={[
            { key: "games", label: "Games played", color: COLOR.games, values: series.map((p) => p.gamesPlayed) },
            { key: "won", label: "Games solved", color: COLOR.wins, values: series.map((p) => p.gamesWon) },
          ]}
        />
      </ChartFrame>

      <ChartFrame
        copy={{
          question: "Is the player base growing?",
          description: "Active players and new signups per day.",
          actionIfBad: "Active players flat and signups near zero: promote the sign-in benefits (streaks, history).",
        }}
        empty={series.every((p) => p.activePlayers === 0 && p.signups === 0)}
      >
        <LineChart
          days={days}
          series={[
            { key: "players", label: "Active players", color: COLOR.players, values: series.map((p) => p.activePlayers) },
            { key: "signups", label: "New signups", color: COLOR.signups, dashed: true, values: series.map((p) => p.signups) },
          ]}
        />
      </ChartFrame>

      <ChartFrame
        copy={{
          question: "How is today's case doing?",
          description: "Plays so far today (UTC). The title is the answer, so it is only shown here in the admin.",
        }}
        empty={!todayCase}
      >
        {todayCase ? (
          <dl className="an-today">
            <div>
              <dt>Case</dt>
              <dd>
                #{todayCase.puzzleNumber} · <span className="an-answer">{todayCase.title}</span>
              </dd>
            </div>
            <div>
              <dt>Plays</dt>
              <dd>{formatCount(todayCase.plays)}</dd>
            </div>
            <div>
              <dt>Win rate</dt>
              <dd>{formatPercent(todayCase.winRate)}</dd>
            </div>
            <div>
              <dt>Median solve</dt>
              <dd>{formatDuration(todayCase.medianDurationMs)}</dd>
            </div>
          </dl>
        ) : null}
      </ChartFrame>
    </>
  );
}

export function GameplayView({ data }: { data: AnalyticsGameplay }) {
  const days = data.modeSeries.map((p) => p.day);
  const noGames = data.outcomeSeries.every((p) => p.won + p.gaveUp === 0);
  return (
    <>
      <div className="an-kpis">
        <div className="an-kpi">
          <span className="an-kpi-label">Median guesses to solve</span>
          <strong className="an-kpi-value">{formatNumber(data.guessesToSolve.median, 0)}</strong>
          <span className="an-kpi-delta">p90: {formatNumber(data.guessesToSolve.p90, 0)}</span>
        </div>
        <div className="an-kpi">
          <span className="an-kpi-label">Median solve time</span>
          <strong className="an-kpi-value">{formatDuration(data.solveTimeMs.median)}</strong>
          <span className="an-kpi-delta">p90: {formatDuration(data.solveTimeMs.p90)}</span>
        </div>
        <div className="an-kpi">
          <span className="an-kpi-label">Wins by signed-in players</span>
          <strong className="an-kpi-value">{formatPercent(data.loggedInWinShare)}</strong>
          <span className="an-kpi-delta">share of all wins</span>
        </div>
      </div>

      <ChartFrame
        copy={{
          question: "Which mode do people play?",
          description: "Finished games per day: the daily case vs archive replays (dossier cases count as archive).",
        }}
        empty={noGames}
        csv={{
          filename: "games-by-mode.csv",
          headers: ["day", "daily", "archive"],
          rows: data.modeSeries.map((p) => [p.day, p.daily, p.archive]),
        }}
      >
        <LineChart
          days={days}
          series={[
            { key: "daily", label: "Daily", color: COLOR.games, values: data.modeSeries.map((p) => p.daily) },
            { key: "archive", label: "Archive", color: COLOR.muted, dashed: true, values: data.modeSeries.map((p) => p.archive) },
          ]}
        />
      </ChartFrame>

      <ChartFrame
        copy={{
          question: "Do players finish or give up?",
          description: "Solved and gave-up games per day.",
          goodLooksLike: "Solved clearly above gave-up on most days.",
          actionIfBad: "A rising give-up line points at a hard case; see the Puzzles tab.",
        }}
        empty={noGames}
      >
        <LineChart
          days={days}
          series={[
            { key: "won", label: "Solved", color: COLOR.wins, values: data.outcomeSeries.map((p) => p.won) },
            { key: "gaveUp", label: "Gave up", color: COLOR.muted, dashed: true, values: data.outcomeSeries.map((p) => p.gaveUp) },
          ]}
        />
      </ChartFrame>

      <ChartFrame
        copy={{ question: "How many guesses does a solve take?", description: "Solved games by number of guesses." }}
        empty={data.guessBuckets.every((b) => b.count === 0)}
      >
        <Histogram buckets={data.guessBuckets} color={COLOR.games} />
      </ChartFrame>

      <ChartFrame
        copy={{ question: "How long does a solve take?", description: "Solved games by time to solve." }}
        empty={data.durationBuckets.every((b) => b.count === 0)}
      >
        <Histogram buckets={data.durationBuckets} color={COLOR.wins} />
      </ChartFrame>

      <ChartFrame
        copy={{
          question: "How accurate are guesses?",
          description: "Games by share of guesses that were hits (all finished games with that data).",
        }}
        empty={data.accuracyBuckets.every((b) => b.count === 0)}
      >
        <Histogram buckets={data.accuracyBuckets} color={COLOR.players} />
      </ChartFrame>

      <ChartFrame
        copy={{ question: "Is the daily harder than replays?", description: "Win rate and median solve time by mode." }}
        empty={data.bySource.length === 0}
      >
        <div className="an-table-wrap">
          <table className="an-table">
            <thead>
              <tr>
                <th>Mode</th>
                <th>Games</th>
                <th>Win rate</th>
                <th>Median solve</th>
              </tr>
            </thead>
            <tbody>
              {data.bySource.map((row) => (
                <tr key={row.source}>
                  <td>{row.source === "DAILY" ? "Daily" : "Archive / dossier"}</td>
                  <td>{formatCount(row.games)}</td>
                  <td>{formatPercent(row.winRate)}</td>
                  <td>{formatDuration(row.medianDurationMs)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartFrame>
    </>
  );
}

export function UsersView({ data }: { data: AnalyticsUsers }) {
  const days = data.signupSeries.map((p) => p.day);
  return (
    <>
      <div className="an-kpis">
        <div className="an-kpi">
          <span className="an-kpi-label">Total accounts</span>
          <strong className="an-kpi-value">{formatCount(data.totals.users)}</strong>
          <span className="an-kpi-delta">+{formatCount(data.totals.signupsInRange)} in period</span>
        </div>
        <div className="an-kpi">
          <span className="an-kpi-label">Verified email rate</span>
          <strong className="an-kpi-value">{formatPercent(data.totals.verifiedRate)}</strong>
          <span className="an-kpi-delta">{formatCount(data.totals.verifiedUsers)} verified</span>
        </div>
        <div className="an-kpi" title="Average daily active players ÷ monthly active players on the last day.">
          <span className="an-kpi-label">Stickiness (DAU/MAU)</span>
          <strong className="an-kpi-value">{formatPercent(data.stickiness)}</strong>
          <span className="an-kpi-delta">higher = more habit</span>
        </div>
      </div>

      <ChartFrame
        copy={{
          question: "How do people sign up?",
          description: "New accounts per day by sign-in method.",
          actionIfBad: "Almost all password signups means Google sign-in may be hidden or failing; test it.",
        }}
        empty={data.signupSeries.every((p) => p.google + p.password === 0)}
        csv={{
          filename: "signups.csv",
          headers: ["day", "password", "google"],
          rows: data.signupSeries.map((p) => [p.day, p.password, p.google]),
        }}
      >
        <LineChart
          days={days}
          series={[
            { key: "password", label: "Email & password", color: COLOR.signups, values: data.signupSeries.map((p) => p.password) },
            { key: "google", label: "Google", color: COLOR.players, dashed: true, values: data.signupSeries.map((p) => p.google) },
          ]}
        />
      </ChartFrame>

      <ChartFrame
        copy={{ question: "How is the account base growing?", description: "Cumulative accounts at the end of each day." }}
        empty={data.totals.users === 0}
      >
        <LineChart
          days={data.accountGrowth.map((p) => p.day)}
          series={[{ key: "total", label: "Accounts", color: COLOR.signups, values: data.accountGrowth.map((p) => p.total) }]}
        />
      </ChartFrame>

      <ChartFrame
        copy={{
          question: "How many people play each day, week and month?",
          description: "Distinct players with a finished game: per day (DAU), trailing 7 days (WAU), trailing 30 days (MAU).",
        }}
        empty={data.activeSeries.every((p) => p.mau === 0)}
        csv={{
          filename: "active-users.csv",
          headers: ["day", "dau", "wau", "mau"],
          rows: data.activeSeries.map((p) => [p.day, p.dau, p.wau, p.mau]),
        }}
      >
        <LineChart
          days={data.activeSeries.map((p) => p.day)}
          series={[
            { key: "dau", label: "DAU", color: COLOR.players, values: data.activeSeries.map((p) => p.dau) },
            { key: "wau", label: "WAU", color: COLOR.games, dashed: true, values: data.activeSeries.map((p) => p.wau) },
            { key: "mau", label: "MAU", color: COLOR.muted, dashed: true, values: data.activeSeries.map((p) => p.mau) },
          ]}
        />
      </ChartFrame>

      <ChartFrame
        copy={{ question: "How often do players come back?", description: "Players by number of days played in the last 30 days." }}
        empty={data.daysPlayedBuckets.every((b) => b.count === 0)}
      >
        <Histogram buckets={data.daysPlayedBuckets} color={COLOR.players} />
      </ChartFrame>

      <ChartFrame
        copy={{ question: "How long are current streaks?", description: "Players by current daily streak length (players with no streak are omitted)." }}
        empty={data.streakBuckets.every((b) => b.count === 0)}
      >
        <Histogram buckets={data.streakBuckets} color={COLOR.wins} />
      </ChartFrame>

      <ChartFrame
        copy={{ question: "Who plays the most?", description: "Top signed-in players this period. Display names only, no emails." }}
        empty={data.topPlayers.length === 0}
      >
        <div className="an-table-wrap">
          <table className="an-table">
            <thead>
              <tr>
                <th>Player</th>
                <th>Wins</th>
                <th>Games</th>
                <th>Streak</th>
                <th>Last played</th>
              </tr>
            </thead>
            <tbody>
              {data.topPlayers.map((p, i) => (
                <tr key={`${p.displayName}-${i}`}>
                  <td>{p.displayName}</td>
                  <td>{formatCount(p.wins)}</td>
                  <td>{formatCount(p.games)}</td>
                  <td>{p.currentStreak}</td>
                  <td>{formatDay(p.lastPlayedAt.slice(0, 10))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartFrame>
    </>
  );
}

const FLAG_LABEL: Record<AnalyticsPuzzleFlag, string> = {
  too_easy: "Too easy",
  too_hard: "Too hard",
  ok: "OK",
  low_data: "Not enough plays",
};

type SortKey = "date" | "plays" | "winRate" | "giveUpRate" | "median";

export function PuzzlesView({ data }: { data: AnalyticsPuzzles }) {
  const [sort, setSort] = useState<SortKey>("date");
  const [flagged, setFlagged] = useState(false);
  const rows = useMemo(() => {
    const filtered = flagged
      ? data.items.filter((i) => i.flag === "too_easy" || i.flag === "too_hard")
      : data.items;
    const value = (r: (typeof filtered)[number]): number => {
      switch (sort) {
        case "plays":
          return r.plays;
        case "winRate":
          return r.winRate ?? -1;
        case "giveUpRate":
          return r.giveUpRate ?? -1;
        case "median":
          return r.medianDurationMs ?? -1;
        default:
          return r.date ? Date.parse(r.date) : r.puzzleNumber;
      }
    };
    return [...filtered].sort((a, b) => value(b) - value(a));
  }, [data.items, sort, flagged]);

  const hardest = useMemo(
    () =>
      data.items
        .filter((i) => i.winRate !== null && i.flag !== "low_data")
        .sort((a, b) => (a.winRate ?? 0) - (b.winRate ?? 0))
        .slice(0, 5)
        .map((i) => ({ label: `#${i.puzzleNumber} ${i.title}`, value: i.winRate ?? 0 })),
    [data.items],
  );

  return (
    <>
      <ChartFrame
        copy={{
          question: "Which cases are hardest?",
          description: "Lowest win rate among cases with enough plays. Titles are answers, shown only in the admin.",
          goodLooksLike: "Most cases between 20% and 90% solved.",
          actionIfBad: "Under 20% solved: consider an easier follow-up. Over 90% solved in under 2 minutes: too easy.",
        }}
        empty={hardest.length === 0}
      >
        <BarList items={hardest} color={COLOR.games} format={(v) => formatPercent(v)} />
      </ChartFrame>

      <ChartFrame
        copy={{
          question: "How did each case perform?",
          description: "One row per case played in the period. Click a column to sort.",
        }}
        empty={data.items.length === 0}
        csv={{
          filename: "puzzles.csv",
          headers: ["number", "date", "title", "plays", "win_rate", "give_up_rate", "median_ms", "median_guesses", "flag"],
          rows: data.items.map((i) => [i.puzzleNumber, i.date, i.title, i.plays, i.winRate, i.giveUpRate, i.medianDurationMs, i.medianGuessCount, i.flag]),
        }}
      >
        <label className="an-check">
          <input type="checkbox" checked={flagged} onChange={(e) => setFlagged(e.target.checked)} />
          Only too easy / too hard
        </label>
        <div className="an-table-wrap">
          <table className="an-table">
            <thead>
              <tr>
                <th>
                  <button type="button" className="an-sort" onClick={() => setSort("date")}>Case</button>
                </th>
                <th>
                  <button type="button" className="an-sort" onClick={() => setSort("plays")}>Plays</button>
                </th>
                <th>
                  <button type="button" className="an-sort" onClick={() => setSort("winRate")}>Win rate</button>
                </th>
                <th>
                  <button type="button" className="an-sort" onClick={() => setSort("giveUpRate")}>Gave up</button>
                </th>
                <th>
                  <button type="button" className="an-sort" onClick={() => setSort("median")}>Median solve</button>
                </th>
                <th>Median guesses</th>
                <th>Verdict</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.puzzleId}>
                  <td>
                    #{row.puzzleNumber} {row.title}
                    {row.date ? <span className="muted"> · {formatDay(row.date)}</span> : null}
                  </td>
                  <td>{formatCount(row.plays)}</td>
                  <td>{formatPercent(row.winRate)}</td>
                  <td>{formatPercent(row.giveUpRate)}</td>
                  <td>{formatDuration(row.medianDurationMs)}</td>
                  <td>{formatNumber(row.medianGuessCount, 0)}</td>
                  <td>
                    <span className={`an-flag an-flag-${row.flag}`}>{FLAG_LABEL[row.flag]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartFrame>
    </>
  );
}
