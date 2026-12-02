import { scaleLinear } from 'd3-scale';
import { useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { quantile } from '../distributions/core';
import type { Interval, Params, UnivariateDistribution } from '../distributions/types';
import { useElementWidth } from '../hooks';
import { clamp, countAtMost, formatNumber, linspace } from '../math/numeric';
import { Tex } from './Tex';

export interface ChartSeries {
  id: string;
  params: Params;
  /** A CSS colour, normally one of the --series-N variables. */
  color: string;
  /** LaTeX description of the parameters, shown in the tooltip. */
  label: string;
}

export type ChartMode = 'pdf' | 'cdf';

interface Props {
  dist: UnivariateDistribution;
  /** The first series is the live one; the rest are pinned for comparison. */
  series: ChartSeries[];
  mode: ChartMode;
  /** Probability-calculator interval, drawn on the live series. */
  interval?: Interval | null;
  onIntervalChange?: (interval: Interval) => void;
  sample?: Float64Array | null;
  ariaLabel: string;
  /** Use a shorter plot, e.g. as a secondary chart. */
  compact?: boolean;
}

type Point = [number, number];

const MARGIN = { top: 30, right: 18, bottom: 40, left: 54 };
const GRID = 400;

interface Bar {
  x0: number;
  x1: number;
  y: number;
}

interface Model {
  domain: [number, number];
  /** Integer positions, for discrete distributions. */
  ks: number[];
  curves: Point[][];
  yMax: number;
  bars: Bar[];
  ecdf: Point[] | null;
}

function curvePoints(
  dist: UnivariateDistribution,
  p: Params,
  mode: ChartMode,
  domain: [number, number],
): Point[] {
  const [d0, d1] = domain;
  if (mode === 'cdf') return linspace(d0, d1, GRID + 1).map((x) => [x, dist.cdf(x, p)]);
  const [s0, s1] = dist.support(p);
  const lo = Math.max(d0, s0);
  const hi = Math.min(d1, s1);
  if (lo >= hi) return [[d0, 0], [d1, 0]];
  const points: Point[] = [];
  // Draw the jump at a finite support boundary as a vertical line.
  if (lo > d0) points.push([d0, 0], [lo, 0]);
  for (const x of linspace(lo, hi, GRID + 1)) points.push([x, dist.pdf(x, p)]);
  if (hi < d1) points.push([hi, 0], [d1, 0]);
  return points;
}

/** The top of the y-axis for a density, ignoring singularities at the support boundary. */
function densityCeiling(dist: UnivariateDistribution, p: Params, points: Point[]): number {
  const [s0, s1] = dist.support(p);
  const unbounded =
    (Number.isFinite(s0) && dist.pdf(s0, p) === Infinity) ||
    (Number.isFinite(s1) && dist.pdf(s1, p) === Infinity);
  if (!unbounded) {
    let max = 0;
    for (const [, y] of points) if (Number.isFinite(y) && y > max) max = y;
    return max;
  }
  const xa = quantile(dist, 0.15, p);
  const xb = quantile(dist, 0.85, p);
  let max = Math.max(dist.pdf(xa, p), dist.pdf(xb, p));
  for (const [x, y] of points) if (x >= xa && x <= xb && Number.isFinite(y) && y > max) max = y;
  return max * 1.3;
}

function buildModel(
  dist: UnivariateDistribution,
  series: ChartSeries[],
  mode: ChartMode,
  sample: Float64Array | null | undefined,
): Model {
  const discrete = dist.kind === 'discrete';
  let d0 = Infinity;
  let d1 = -Infinity;
  for (const s of series) {
    const [a, b] = dist.domain(s.params);
    d0 = Math.min(d0, a);
    d1 = Math.max(d1, b);
  }
  const domain: [number, number] = [d0, d1];
  const live = series[0].params;

  const ks: number[] = [];
  if (discrete) for (let k = d0; k <= d1; k++) ks.push(k);

  const curves = series.map((s) =>
    discrete
      ? ks.map<Point>((k) => [k, mode === 'cdf' ? dist.cdf(k, s.params) : dist.pdf(k, s.params)])
      : curvePoints(dist, s.params, mode, domain),
  );

  let yMax = 1;
  if (mode === 'pdf') {
    yMax = 0;
    series.forEach((s, i) => {
      const ceiling = discrete
        ? Math.max(...curves[i].map(([, y]) => y))
        : densityCeiling(dist, s.params, curves[i]);
      yMax = Math.max(yMax, ceiling);
    });
    if (!(yMax > 0)) yMax = 1;
  }

  const bars: Bar[] = [];
  let ecdf: Point[] | null = null;
  if (sample && sample.length > 0) {
    const n = sample.length;
    if (mode === 'cdf') {
      const sorted = Float64Array.from(sample).sort();
      const xs = discrete ? ks : linspace(d0, d1, GRID + 1);
      ecdf = xs.map((x) => [x, countAtMost(sorted, x) / n]);
    } else if (discrete) {
      const counts = new Map<number, number>();
      for (const value of sample) counts.set(value, (counts.get(value) ?? 0) + 1);
      for (const k of ks) {
        const count = counts.get(k);
        if (count) bars.push({ x0: k, x1: k, y: count / n });
      }
    } else {
      // Bin the central part of the distribution, so a few extreme draws do not flatten the bars.
      const lo = Math.max(d0, quantile(dist, 0.001, live));
      const hi = Math.min(d1, quantile(dist, 0.999, live));
      const binCount = clamp(Math.ceil(2 * Math.cbrt(n)), 8, 60);
      const width = (hi - lo) / binCount;
      if (width > 0) {
        const counts = new Array<number>(binCount).fill(0);
        for (const value of sample) {
          if (value < lo || value > hi) continue;
          counts[Math.min(binCount - 1, Math.floor((value - lo) / width))]++;
        }
        counts.forEach((count, i) => {
          if (count) bars.push({ x0: lo + i * width, x1: lo + (i + 1) * width, y: count / (n * width) });
        });
      }
    }
    if (mode === 'pdf' && bars.length > 0) {
      const tallest = Math.max(...bars.map((bar) => bar.y));
      yMax = Math.max(yMax, Math.min(tallest, yMax * 1.6));
    }
  }

  return { domain, ks, curves, yMax, bars, ecdf };
}

/** A bar with rounded top corners and a square base. */
function barPath(x: number, y: number, width: number, height: number): string {
  const r = Math.min(4, width / 2, Math.max(0, height));
  return `M${x},${y + height}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + height}Z`;
}

function snapStep(range: number): number {
  return range <= 2 ? 0.001 : range <= 50 ? 0.01 : 0.1;
}

export function DistributionChart({
  dist,
  series,
  mode,
  interval = null,
  onIntervalChange,
  sample = null,
  ariaLabel,
  compact = false,
}: Props) {
  const [containerRef, width] = useElementWidth<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef<'a' | 'b' | null>(null);
  const clipId = useId();
  const [hoverX, setHoverX] = useState<number | null>(null);

  const discrete = dist.kind === 'discrete';
  const model = useMemo(() => buildModel(dist, series, mode, sample), [dist, series, mode, sample]);

  const height = compact ? 220 : clamp(Math.round(width * 0.5), 260, 380);
  const innerW = Math.max(10, width - MARGIN.left - MARGIN.right);
  const innerH = height - MARGIN.top - MARGIN.bottom;
  const [d0, d1] = model.domain;
  const yTop = mode === 'cdf' ? 1.04 : model.yMax * 1.08;

  const x = scaleLinear()
    .domain(discrete ? [d0 - 0.6, d1 + 0.6] : [d0, d1])
    .range([0, innerW]);
  const y = scaleLinear().domain([0, yTop]).range([innerH, 0]);
  const py = (value: number) => y(Math.min(value, yTop * 3));
  const spacing = discrete ? x(1) - x(0) : 0;

  const tickCount = Math.max(2, Math.floor(innerW / 70));
  const xTicks = discrete ? x.ticks(tickCount).filter(Number.isInteger) : x.ticks(tickCount);
  const xFormat = x.tickFormat(tickCount);
  const yTicks = mode === 'cdf' ? [0, 0.25, 0.5, 0.75, 1] : y.ticks(5);
  const yFormat = mode === 'cdf' ? (tick: number) => String(tick) : y.tickFormat(5);

  const yTitle = discrete
    ? mode === 'cdf'
      ? 'P(X ≤ k)'
      : 'P(X = k)'
    : mode === 'cdf'
      ? 'F(x)'
      : 'f(x)';

  const linePath = (points: Point[]) =>
    points.map(([px, value], i) => `${i ? 'L' : 'M'}${x(px).toFixed(2)},${py(value).toFixed(2)}`).join('');

  const stepPath = (points: Point[], before: number) => {
    let d = `M${x(d0 - 0.6)},${y(before)}`;
    for (const [k, value] of points) d += `H${x(k)}V${y(value)}`;
    return `${d}H${x(d1 + 0.6)}`;
  };

  // ----- Probability interval -------------------------------------------------
  const live = series[0];
  const lo = interval ? Math.min(interval.a, interval.b) : 0;
  const hi = interval ? Math.max(interval.a, interval.b) : 0;
  // For a discrete variable the bounds are inclusive, so the shaded band and the
  // handles sit half a unit outside the first and last included integers.
  const half = discrete ? 0.5 : 0;
  const [edge0, edge1] = discrete ? [d0 - 0.6, d1 + 0.6] : [d0, d1];
  const shadedRegions: [number, number][] = [];
  if (interval && mode === 'pdf') {
    if (interval.type === 'between') shadedRegions.push([lo - half, hi + half]);
    if (interval.type === 'left') shadedRegions.push([edge0, interval.b + half]);
    if (interval.type === 'right') shadedRegions.push([interval.a - half, edge1]);
    if (interval.type === 'outside') {
      // Strict inequalities: a and b themselves are excluded.
      shadedRegions.push([edge0, lo - half], [hi + half, edge1]);
    }
  }
  const bandRect = ([from, to]: [number, number]) => {
    const start = clamp(from, edge0, edge1);
    const end = clamp(to, edge0, edge1);
    return end > start ? { x: x(start), width: x(end) - x(start) } : null;
  };
  const areaPath = ([from, to]: [number, number]) => {
    const start = clamp(from, d0, d1);
    const end = clamp(to, d0, d1);
    if (end <= start) return '';
    const inside = model.curves[0].filter(([px]) => px > start && px < end);
    const points: Point[] = [
      [start, dist.pdf(start, live.params)],
      ...inside,
      [end, dist.pdf(end, live.params)],
    ];
    return `M${x(start)},${y(0)}${points
      .map(([px, value]) => `L${x(px).toFixed(2)},${py(value).toFixed(2)}`)
      .join('')}L${x(end)},${y(0)}Z`;
  };

  const handles: ('a' | 'b')[] = !interval
    ? []
    : interval.type === 'left'
      ? ['b']
      : interval.type === 'right'
        ? ['a']
        : ['a', 'b'];

  const snap = (value: number) => {
    const clamped = clamp(value, d0, d1);
    if (discrete) return Math.round(clamped);
    const step = snapStep(d1 - d0);
    return Number((Math.round(clamped / step) * step).toFixed(3));
  };

  /** Where a handle is drawn, in data units. */
  const handleValue = (which: 'a' | 'b', bound: number) =>
    which === 'a' ? bound - half : bound + half;

  const setBound = (which: 'a' | 'b', value: number) => {
    if (!interval || !onIntervalChange) return;
    const next = { ...interval };
    const two = interval.type === 'between' || interval.type === 'outside';
    if (which === 'a') next.a = two ? Math.min(snap(value), interval.b) : snap(value);
    else next.b = two ? Math.max(snap(value), interval.a) : snap(value);
    onIntervalChange(next);
  };

  /** Convert a pointer position on the axis into a bound. */
  const moveHandle = (which: 'a' | 'b', position: number) =>
    setBound(which, which === 'a' ? position + half : position - half);

  const pointerValue = (event: PointerEvent): number => {
    const rect = svgRef.current!.getBoundingClientRect();
    return x.invert(event.clientX - rect.left - MARGIN.left);
  };

  const onHandleKey = (which: 'a' | 'b', event: KeyboardEvent) => {
    if (!interval) return;
    const step = (discrete ? 1 : snapStep(d1 - d0) * 5) * (event.shiftKey ? 10 : 1);
    const current = which === 'a' ? interval.a : interval.b;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') setBound(which, current - step);
    else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') setBound(which, current + step);
    else return;
    event.preventDefault();
  };

  // ----- Hover ----------------------------------------------------------------
  const onPlotMove = (event: PointerEvent) => {
    const value = clamp(pointerValue(event), d0, d1);
    setHoverX(discrete ? Math.round(value) : value);
  };
  const hoverRows =
    hoverX === null
      ? []
      : series.map((s) => ({
          ...s,
          density: dist.pdf(hoverX, s.params),
          cumulative: dist.cdf(hoverX, s.params),
        }));
  const hoverPx = hoverX === null ? 0 : x(hoverX);
  const tooltipOnLeft = hoverPx > innerW * 0.6;

  const dotRadius = clamp(spacing * 0.28, 0, 4.5);
  const groupOffset = (index: number) =>
    series.length > 1 && spacing >= 8
      ? (index - (series.length - 1) / 2) * Math.min(spacing * 0.22, 7)
      : 0;
  const sampleBarWidth = clamp(spacing * 0.62, 2, 24);

  return (
    <div className="chart" ref={containerRef}>
      {width > 0 && (
        <svg ref={svgRef} width={width} height={height} role="img" aria-label={ariaLabel}>
          <defs>
            <clipPath id={clipId}>
              <rect x={0} y={-2} width={innerW} height={innerH + 2} />
            </clipPath>
          </defs>
          <g transform={`translate(${MARGIN.left},${MARGIN.top})`}>
            {yTicks.map((tick) => (
              <g key={tick} transform={`translate(0,${y(tick)})`}>
                <line className="chart-grid" x2={innerW} />
                <text className="chart-tick" x={-8} dy="0.32em" textAnchor="end">
                  {yFormat(tick)}
                </text>
              </g>
            ))}

            <g clipPath={`url(#${clipId})`}>
              {/* Sample: histogram (continuous) or relative frequencies (discrete). */}
              {model.bars.map((bar) => {
                const left = discrete ? x(bar.x0) - sampleBarWidth / 2 : x(bar.x0) + 0.5;
                const barWidth = discrete ? sampleBarWidth : Math.max(1, x(bar.x1) - x(bar.x0) - 1);
                const top = py(bar.y);
                return (
                  <path
                    key={bar.x0}
                    className="chart-sample"
                    d={barPath(left, top, barWidth, y(0) - top)}
                  />
                );
              })}

              {shadedRegions.map((region, i) => {
                if (!discrete) {
                  return <path key={i} d={areaPath(region)} fill={live.color} opacity={0.26} />;
                }
                const band = bandRect(region);
                return band ? (
                  <rect key={i} {...band} y={0} height={innerH} fill={live.color} opacity={0.12} />
                ) : null;
              })}

              {/* Curves: pinned ones first, so the live curve is drawn on top. */}
              {series
                .map((s, i) => ({ s, i }))
                .reverse()
                .map(({ s, i }) => {
                  const points = model.curves[i];
                  if (!discrete) {
                    return (
                      <g key={s.id}>
                        {i === 0 && mode === 'pdf' && series.length === 1 && !interval && (
                          <path
                            d={`${linePath(points)}L${x(d1)},${y(0)}L${x(d0)},${y(0)}Z`}
                            fill={s.color}
                            opacity={0.1}
                          />
                        )}
                        <path className="chart-line" d={linePath(points)} stroke={s.color} />
                      </g>
                    );
                  }
                  if (mode === 'cdf') {
                    const before = dist.cdf(d0 - 1, s.params);
                    return (
                      <g key={s.id}>
                        <path className="chart-line" d={stepPath(points, before)} stroke={s.color} />
                        {spacing >= 14 &&
                          points.map(([k, value]) => (
                            <circle
                              key={k}
                              className="chart-dot"
                              cx={x(k)}
                              cy={y(value)}
                              r={Math.min(dotRadius, 4)}
                              fill={s.color}
                            />
                          ))}
                      </g>
                    );
                  }
                  const offset = groupOffset(i);
                  return (
                    <g key={s.id}>
                      {points.map(([k, value]) => {
                        if (value <= 0) return null;
                        return (
                          <g key={k}>
                            <line
                              className="chart-stem"
                              x1={x(k) + offset}
                              x2={x(k) + offset}
                              y1={y(0)}
                              y2={y(value)}
                              stroke={s.color}
                              strokeWidth={spacing < 5 ? 1.5 : 2}
                            />
                            {dotRadius >= 2 && (
                              <circle
                                className={dotRadius >= 3.5 ? 'chart-dot' : undefined}
                                cx={x(k) + offset}
                                cy={y(value)}
                                r={dotRadius}
                                fill={s.color}
                              />
                            )}
                          </g>
                        );
                      })}
                    </g>
                  );
                })}

              {model.ecdf && (
                <path
                  className="chart-ecdf"
                  d={discrete ? stepPath(model.ecdf, 0) : linePath(model.ecdf)}
                />
              )}
            </g>

            {/* In CDF mode, mark the interval bounds on the curve. */}
            {interval &&
              mode === 'cdf' &&
              handles.map((which) => {
                // P(X ≥ a) excludes F(a − 1) for a discrete variable, so mark that step instead:
                // the gap between the two guides is then exactly the probability shown.
                const bound = which === 'a' ? interval.a - (discrete ? 1 : 0) : interval.b;
                const value = dist.cdf(bound, live.params);
                return (
                  <g key={which} className="chart-guide">
                    <line x1={0} x2={x(bound)} y1={y(value)} y2={y(value)} />
                    <circle className="chart-dot" cx={x(bound)} cy={y(value)} r={4} fill={live.color} />
                  </g>
                );
              })}

            <line className="chart-axis" x1={0} x2={innerW} y1={innerH} y2={innerH} />
            {xTicks.map((tick) => (
              <g key={tick} transform={`translate(${x(tick)},${innerH})`}>
                <line className="chart-axis" y2={5} />
                <text className="chart-tick" y={20} textAnchor="middle">
                  {xFormat(tick)}
                </text>
              </g>
            ))}
            <text className="chart-title" x={innerW} y={innerH + 36} textAnchor="end">
              {discrete ? 'k' : 'x'}
            </text>
            <text className="chart-title" x={-MARGIN.left + 6} y={-14}>
              {yTitle}
            </text>

            {hoverX !== null && (
              <g pointerEvents="none">
                <line className="chart-crosshair" x1={hoverPx} x2={hoverPx} y1={0} y2={innerH} />
                {hoverRows.map((row) => {
                  const value = mode === 'cdf' ? row.cumulative : row.density;
                  if (!Number.isFinite(value) || value > yTop) return null;
                  return (
                    <circle
                      key={row.id}
                      className="chart-dot"
                      cx={hoverPx}
                      cy={y(value)}
                      r={4.5}
                      fill={row.color}
                    />
                  );
                })}
              </g>
            )}

            <rect
              className="chart-hit"
              width={innerW}
              height={innerH}
              onPointerMove={onPlotMove}
              onPointerLeave={() => setHoverX(null)}
            />

            {interval &&
              handles.map((which) => {
                const bound = which === 'a' ? interval.a : interval.b;
                const px = x(clamp(handleValue(which, bound), edge0, edge1));
                return (
                  <g
                    key={which}
                    className="chart-handle"
                    transform={`translate(${px},0)`}
                    tabIndex={0}
                    role="slider"
                    aria-label={which}
                    aria-valuemin={d0}
                    aria-valuemax={d1}
                    aria-valuenow={bound}
                    onKeyDown={(event) => onHandleKey(which, event)}
                    onPointerDown={(event) => {
                      dragging.current = which;
                      event.currentTarget.setPointerCapture(event.pointerId);
                      setHoverX(null);
                    }}
                    onPointerMove={(event) => {
                      if (dragging.current === which) moveHandle(which, pointerValue(event));
                    }}
                    onPointerUp={() => {
                      dragging.current = null;
                    }}
                    onPointerCancel={() => {
                      dragging.current = null;
                    }}
                  >
                    <rect x={-12} y={-24} width={24} height={innerH + 24} fill="transparent" />
                    <line y1={-6} y2={innerH} />
                    <rect className="chart-handle-grip" x={-9} y={-24} width={18} height={18} rx={5} />
                    <text y={-11} textAnchor="middle">
                      {which}
                    </text>
                  </g>
                );
              })}
          </g>
        </svg>
      )}

      {hoverX !== null && (
        <div
          className="chart-tooltip"
          style={{
            top: MARGIN.top + 6,
            left: MARGIN.left + hoverPx + (tooltipOnLeft ? -12 : 12),
            transform: tooltipOnLeft ? 'translateX(-100%)' : undefined,
          }}
        >
          <table>
            <thead>
              <tr>
                <th>
                  {discrete ? 'k' : 'x'} = {discrete ? hoverX : formatNumber(hoverX, 3)}
                </th>
                <th>{discrete ? 'P(X = k)' : 'f(x)'}</th>
                <th>{discrete ? 'P(X ≤ k)' : 'F(x)'}</th>
              </tr>
            </thead>
            <tbody>
              {hoverRows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <span className="line-key" style={{ background: row.color }} />
                    {series.length > 1 && <Tex>{row.label}</Tex>}
                  </td>
                  <td className={mode === 'pdf' ? 'strong' : undefined}>
                    {formatNumber(row.density)}
                  </td>
                  <td className={mode === 'cdf' ? 'strong' : undefined}>
                    {formatNumber(row.cumulative)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
