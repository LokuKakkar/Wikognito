import type { AnalyticsKpi } from "@redactle/shared";
import { deltaPercent } from "./format";

export function KpiTile({
  label,
  hint,
  kpi,
  format,
  /** For metrics where a drop is good (e.g. solve time). */
  lowerIsBetter = false,
}: {
  label: string;
  hint: string;
  kpi: AnalyticsKpi;
  format: (value: number | null) => string;
  lowerIsBetter?: boolean;
}) {
  const delta = deltaPercent(kpi.value, kpi.previous);
  const good = delta === null || delta === 0 ? null : lowerIsBetter ? delta < 0 : delta > 0;
  return (
    <div className="an-kpi" title={hint}>
      <span className="an-kpi-label">{label}</span>
      <strong className="an-kpi-value">{format(kpi.value)}</strong>
      <span
        className={`an-kpi-delta${good === null ? "" : good ? " an-good" : " an-bad"}`}
        aria-label={delta === null ? "No comparison available" : `${delta > 0 ? "Up" : "Down"} ${Math.abs(delta * 100).toFixed(0)} percent vs previous period`}
      >
        {delta === null ? "no prior data" : `${delta > 0 ? "▲" : delta < 0 ? "▼" : "•"} ${Math.abs(delta * 100).toFixed(0)}% vs previous`}
      </span>
    </div>
  );
}
