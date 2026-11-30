"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ANALYTICS_RANGE_DAYS } from "@redactle/shared";
import { fetchAdminAnalytics, type AnalyticsViewMap } from "@/lib/api";
import { AdminNav } from "../AdminNav";
import { GameplayView, OverviewView, PuzzlesView, UsersView } from "./views";

const VIEWS = [
  { id: "overview", label: "Overview" },
  { id: "gameplay", label: "Gameplay" },
  { id: "users", label: "Users" },
  { id: "puzzles", label: "Puzzles" },
] as const;
type ViewId = (typeof VIEWS)[number]["id"];

const RANGE_LABELS: Record<number, string> = { 1: "Today", 7: "7 days", 30: "30 days", 90: "90 days" };

function parseView(value: string | null): ViewId {
  return VIEWS.some((v) => v.id === value) ? (value as ViewId) : "overview";
}

function parseDays(value: string | null): number {
  const n = Number(value);
  return (ANALYTICS_RANGE_DAYS as readonly number[]).includes(n) ? n : 30;
}

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; view: ViewId; data: AnalyticsViewMap[ViewId] };

export function AdminAnalyticsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const view = parseView(params.get("view"));
  const days = parseDays(params.get("days"));
  const includeDemo = params.get("demo") === "1";
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });
    fetchAdminAnalytics(view, { days, includeDemo })
      .then((data) => {
        if (!cancelled) setState({ status: "ready", view, data });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: "error",
            message: error instanceof Error ? error.message : "Could not load analytics.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [view, days, includeDemo, reloadKey]);

  // Filters live in the URL so a view can be bookmarked and shared.
  function update(next: { view?: ViewId; days?: number; demo?: boolean }) {
    const query = new URLSearchParams();
    query.set("view", next.view ?? view);
    query.set("days", String(next.days ?? days));
    if (next.demo ?? includeDemo) query.set("demo", "1");
    router.replace(`${pathname}?${query.toString()}`);
  }

  const generatedAt =
    state.status === "ready"
      ? new Date(state.data.generatedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
      : null;

  return (
    <main className="page an-page">
      <h1>Analytics</h1>
      <AdminNav />
      <div className="an-controls">
        <nav className="an-tabs" aria-label="Analytics views">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              className={v.id === view ? "an-tab an-tab-active" : "an-tab"}
              aria-current={v.id === view ? "page" : undefined}
              onClick={() => update({ view: v.id })}
            >
              {v.label}
            </button>
          ))}
        </nav>
        <div className="an-filters">
          <label>
            <span className="an-filter-label">Period</span>
            <select value={days} onChange={(e) => update({ days: Number(e.target.value) })}>
              {ANALYTICS_RANGE_DAYS.map((d) => (
                <option key={d} value={d}>
                  {RANGE_LABELS[d]}
                </option>
              ))}
            </select>
          </label>
          <label className="an-check">
            <input type="checkbox" checked={includeDemo} onChange={(e) => update({ demo: e.target.checked })} />
            Include demo accounts
          </label>
          <button type="button" className="an-link-btn" onClick={() => setReloadKey((k) => k + 1)}>
            Refresh
          </button>
        </div>
      </div>
      <p className="an-asof muted">
        {state.status === "ready"
          ? `${state.data.range.from} to ${state.data.range.to} (UTC) · data as of ${generatedAt} · demo accounts ${includeDemo ? "included" : "excluded"}`
          : "UTC days. Demo accounts are excluded by default."}
      </p>

      {state.status === "loading" ? <p className="muted" role="status">Loading analytics…</p> : null}
      {state.status === "error" ? (
        <p className="muted" role="alert">
          {state.message}
        </p>
      ) : null}
      {state.status === "ready" && state.view === "overview" ? (
        <OverviewView data={state.data as AnalyticsViewMap["overview"]} />
      ) : null}
      {state.status === "ready" && state.view === "gameplay" ? (
        <GameplayView data={state.data as AnalyticsViewMap["gameplay"]} />
      ) : null}
      {state.status === "ready" && state.view === "users" ? (
        <UsersView data={state.data as AnalyticsViewMap["users"]} />
      ) : null}
      {state.status === "ready" && state.view === "puzzles" ? (
        <PuzzlesView data={state.data as AnalyticsViewMap["puzzles"]} />
      ) : null}
      <p className="muted an-foot">
        Numbers come from stored game results, so they match the leaderboard data. Traffic, referrers and
        funnels arrive with the tracking phases of the analytics plan (docs/analytics-plan.md).
      </p>
    </main>
  );
}
