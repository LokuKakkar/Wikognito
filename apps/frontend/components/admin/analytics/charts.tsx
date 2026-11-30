"use client";

import { useId, useState, type ReactNode } from "react";
import { downloadCsv, formatCount, formatDay, toCsv } from "./format";

export interface ChartCopy {
  /** The question the chart answers. */
  question: string;
  /** What the numbers mean. */
  description: string;
  /** What good looks like. */
  goodLooksLike?: string;
  /** What to do if it is bad. */
  actionIfBad?: string;
}

interface CsvSpec {
  filename: string;
  headers: string[];
  rows: Array<Array<string | number | null>>;
}

export function ChartFrame({
  copy,
  csv,
  empty,
  children,
}: {
  copy: ChartCopy;
  csv?: CsvSpec;
  empty?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="an-card" aria-label={copy.question}>
      <header className="an-card-head">
        <div>
          <h3>{copy.question}</h3>
          <p className="an-sub">{copy.description}</p>
        </div>
        {csv && !empty ? (
          <button
            type="button"
            className="an-link-btn"
            onClick={() => downloadCsv(csv.filename, toCsv(csv.headers, csv.rows))}
          >
            Export CSV
          </button>
        ) : null}
      </header>
      {empty ? <p className="an-empty">No data in this period yet.</p> : children}
      {copy.goodLooksLike || copy.actionIfBad ? (
        <details className="an-hint">
          <summary>How to read this</summary>
          {copy.goodLooksLike ? (
            <p>
              <strong>Good:</strong> {copy.goodLooksLike}
            </p>
          ) : null}
          {copy.actionIfBad ? (
            <p>
              <strong>If it looks bad:</strong> {copy.actionIfBad}
            </p>
          ) : null}
        </details>
      ) : null}
    </section>
  );
}

export interface LineSeries {
  key: string;
  label: string;
  /** CSS colour token; one colour per metric across every page. */
  color: string;
  dashed?: boolean;
  values: number[];
}

const W = 640;
const H = 220;
const PAD = { top: 12, right: 12, bottom: 28, left: 40 };

function niceMax(max: number): number {
  if (max <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(max));
  const n = max / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * pow;
}

export function LineChart({
  days,
  series,
  format = formatCount,
}: {
  days: string[];
  series: LineSeries[];
  format?: (value: number) => string;
}) {
  const id = useId();
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(0, ...series.flatMap((s) => s.values)));
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (days.length <= 1 ? innerW / 2 : (i / (days.length - 1)) * innerW);
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const labelEvery = Math.max(1, Math.ceil(days.length / 6));

  return (
    <div className="an-chart">
      <ul className="an-legend">
        {series.map((s) => (
          <li key={s.key}>
            <span
              className="an-swatch"
              style={{ background: s.dashed ? "transparent" : s.color, borderColor: s.color }}
              aria-hidden
            />
            {s.label}
          </li>
        ))}
      </ul>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`${id}-t`} className="an-svg">
        <title id={`${id}-t`}>{series.map((s) => s.label).join(", ")} per day</title>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="an-grid" />
            <text x={PAD.left - 6} y={y(t) + 4} textAnchor="end" className="an-axis">
              {format(Math.round(t * 100) / 100)}
            </text>
          </g>
        ))}
        {days.map((day, i) =>
          i % labelEvery === 0 ? (
            <text key={day} x={x(i)} y={H - 8} textAnchor="middle" className="an-axis">
              {formatDay(day)}
            </text>
          ) : null,
        )}
        {series.map((s) => (
          <polyline
            key={s.key}
            fill="none"
            stroke={s.color}
            strokeWidth={2}
            strokeDasharray={s.dashed ? "5 4" : undefined}
            strokeLinejoin="round"
            points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
          />
        ))}
        {hover !== null ? (
          <>
            <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + innerH} className="an-cursor" />
            {series.map((s) => (
              <circle key={s.key} cx={x(hover)} cy={y(s.values[hover] ?? 0)} r={3.5} fill={s.color} />
            ))}
          </>
        ) : null}
        {days.map((day, i) => (
          <rect
            key={day}
            x={x(i) - innerW / Math.max(days.length, 1) / 2}
            y={PAD.top}
            width={innerW / Math.max(days.length, 1)}
            height={innerH}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          />
        ))}
      </svg>
      <p className="an-tooltip" aria-live="polite">
        {hover !== null
          ? `${formatDay(days[hover]!)}: ${series.map((s) => `${s.label} ${format(s.values[hover] ?? 0)}`).join(" · ")}`
          : "Hover the chart for exact values."}
      </p>
      <details className="an-table-toggle">
        <summary>View as table</summary>
        <div className="an-table-wrap">
          <table className="an-table">
            <thead>
              <tr>
                <th>Day</th>
                {series.map((s) => (
                  <th key={s.key}>{s.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map((day, i) => (
                <tr key={day}>
                  <td>{day}</td>
                  {series.map((s) => (
                    <td key={s.key}>{format(s.values[i] ?? 0)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

/** Horizontal bars with direct value labels (no colour-only encoding, no pies). */
export function BarList({
  items,
  color,
  format = formatCount,
}: {
  items: Array<{ label: string; value: number }>;
  color: string;
  format?: (value: number) => string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="an-bars">
      {items.map((item) => (
        <li key={item.label}>
          <span className="an-bar-label">{item.label}</span>
          <span className="an-bar-track">
            <span
              className="an-bar-fill"
              style={{ width: `${(item.value / max) * 100}%`, background: color }}
            />
          </span>
          <span className="an-bar-value">{format(item.value)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Vertical-bar histogram: buckets keep a fixed order, so it reads left to right. */
export function Histogram({
  buckets,
  color,
}: {
  buckets: Array<{ label: string; count: number }>;
  color: string;
}) {
  const max = Math.max(1, ...buckets.map((b) => b.count));
  return (
    <div className="an-hist" role="img" aria-label={buckets.map((b) => `${b.label}: ${b.count}`).join(", ")}>
      {buckets.map((bucket) => (
        <div key={bucket.label} className="an-hist-col">
          <span className="an-hist-count">{formatCount(bucket.count)}</span>
          <span
            className="an-hist-bar"
            style={{ height: `${(bucket.count / max) * 100}%`, background: color }}
          />
          <span className="an-hist-label">{bucket.label}</span>
        </div>
      ))}
    </div>
  );
}
