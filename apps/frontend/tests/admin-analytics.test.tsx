import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { AnalyticsOverview, AnalyticsPuzzles } from "@redactle/shared";
import { OverviewView, PuzzlesView } from "../components/admin/analytics/views";
import { deltaPercent, formatDuration, formatPercent, toCsv } from "../components/admin/analytics/format";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => "/admin/analytics",
  useSearchParams: () => new URLSearchParams(),
}));

const meta = {
  generatedAt: "2026-11-30T12:00:00.000Z",
  range: { from: "2026-11-29", to: "2026-11-30", days: 2 },
  includeDemo: false,
};

describe("analytics formatting", () => {
  it("formats values and nulls", () => {
    expect(formatPercent(0.256)).toBe("26%");
    expect(formatPercent(null)).toBe("–");
    expect(formatDuration(95_000)).toBe("1m 35s");
    expect(formatDuration(null)).toBe("–");
  });

  it("only reports a delta when the previous period has data", () => {
    expect(deltaPercent(15, 10)).toBe(0.5);
    expect(deltaPercent(5, 0)).toBeNull();
    expect(deltaPercent(null, 4)).toBeNull();
  });

  it("escapes CSV cells and neutralises spreadsheet formulas", () => {
    expect(toCsv(["a", "b"], [["x,y", 1], ["=SUM(A1)", null]])).toBe('a,b\n"x,y",1\n\'=SUM(A1),');
  });
});

describe("OverviewView", () => {
  const overview: AnalyticsOverview = {
    ...meta,
    kpis: {
      gamesPlayed: { value: 12, previous: 8 },
      gamesWon: { value: 9, previous: 6 },
      winRate: { value: 0.75, previous: 0.75 },
      medianSolveMs: { value: 90_000, previous: null },
      activePlayers: { value: 7, previous: 5 },
      newSignups: { value: 2, previous: 0 },
      returningPlayers: { value: 3, previous: 1 },
    },
    series: [
      { day: "2026-11-29", gamesPlayed: 5, gamesWon: 4, gamesGaveUp: 1, activePlayers: 4, signups: 1 },
      { day: "2026-11-30", gamesPlayed: 7, gamesWon: 5, gamesGaveUp: 2, activePlayers: 5, signups: 1 },
    ],
    todayCase: { puzzleId: "p", puzzleNumber: 42, date: "2026-11-30", title: "Ada Lovelace", plays: 7, wins: 5, winRate: 5 / 7, medianDurationMs: 60_000 },
  };

  it("renders KPIs, chart questions and the admin-only answer", () => {
    render(<OverviewView data={overview} />);
    expect(screen.getAllByText("Games played").length).toBeGreaterThan(0);
    expect(screen.getByText("Are people playing and finishing cases?")).toBeInTheDocument();
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
    expect(screen.getAllByText("no prior data").length).toBeGreaterThan(0);
  });

  it("shows empty states without crashing when there is no data", () => {
    render(
      <OverviewView
        data={{
          ...overview,
          kpis: {
            ...overview.kpis,
            gamesPlayed: { value: 0, previous: 0 },
          },
          series: overview.series.map((p) => ({ ...p, gamesPlayed: 0, gamesWon: 0, activePlayers: 0, signups: 0 })),
          todayCase: null,
        }}
      />,
    );
    expect(screen.getAllByText("No data in this period yet.").length).toBeGreaterThan(0);
  });
});

describe("PuzzlesView", () => {
  it("lists puzzles with verdict labels", () => {
    const data: AnalyticsPuzzles = {
      ...meta,
      items: [
        { puzzleId: "a", puzzleNumber: 1, date: "2026-11-30", title: "Easy One", plays: 40, winRate: 0.97, giveUpRate: 0.03, medianDurationMs: 50_000, medianGuessCount: 9, flag: "too_easy" },
        { puzzleId: "b", puzzleNumber: 2, date: "2026-11-29", title: "Hard One", plays: 30, winRate: 0.1, giveUpRate: 0.9, medianDurationMs: null, medianGuessCount: null, flag: "too_hard" },
      ],
    };
    render(<PuzzlesView data={data} />);
    expect(screen.getByText("Too easy")).toBeInTheDocument();
    expect(screen.getByText("Too hard")).toBeInTheDocument();
    expect(screen.getAllByText(/Hard One/).length).toBeGreaterThan(0);
  });
});
