import { contours } from 'd3-contour';
import { scaleLinear } from 'd3-scale';
import { useEffect, useId, useMemo, useRef, useState, type PointerEvent } from 'react';
import type { BivariateDistribution, Params } from '../distributions/types';
import { useElementWidth } from '../hooks';
import { useI18n } from '../i18n';
import { clamp, formatNumber } from '../math/numeric';
import { mulberry32 } from '../math/random';
import { useTheme, type Theme } from '../theme';

interface Props {
  dist: BivariateDistribution;
  params: Params;
  /** Interleaved (x, y) pairs. */
  sample: Float64Array | null;
  /** When set, the conditional distribution of Y given X = this value is shown. */
  conditionalX: number | null;
  ariaLabel: string;
}

const LEFT = 46;
const BOTTOM = 40;
const STRIP = 64;
const GAP = 10;
const PAD = 8;
const GRID = 90;
const CONTOUR_LEVELS = [0.1, 0.3, 0.5, 0.7, 0.9];

/** One-hue sequential ramps: density grows away from the chart surface. */
const RAMPS: Record<Theme, string[]> = {
  light: ['#ffffff', '#cce3fd', '#9dc8f7', '#6aabf1', '#338ced', '#2370cd', '#1757ac', '#0e3d7e'],
  dark: ['#191919', '#0e3d7e', '#1757ac', '#2370cd', '#338ced', '#6aabf1', '#9dc8f7', '#cce3fd'],
};

type Rgb = [number, number, number];

function hexToRgb(hex: string): Rgb {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function makeRamp(stops: string[]): (t: number) => Rgb {
  const colors = stops.map(hexToRgb);
  return (t) => {
    const scaled = clamp(t, 0, 1) * (colors.length - 1);
    const i = Math.min(colors.length - 2, Math.floor(scaled));
    const f = scaled - i;
    return [0, 1, 2].map((c) => Math.round(colors[i][c] + f * (colors[i + 1][c] - colors[i][c]))) as Rgb;
  };
}

/** The largest value, unless a boundary singularity dwarfs the rest of the curve. */
function robustMax(values: number[], discrete: boolean): number {
  const finite = values.filter(Number.isFinite);
  const all = Math.max(0, ...finite);
  if (discrete) return all;
  const inner = Math.max(0, ...finite.slice(3, -3));
  return inner > 0 && all > 3 * inner ? 1.5 * inner : all;
}

interface Cell {
  x: number;
  y: number;
  value: number;
}

interface Model {
  xs: number[];
  ys: number[];
  marginalX: number[];
  marginalY: number[];
  /** Continuous: density at cell centres, row-major with y ascending. */
  values: Float64Array | null;
  /** Discrete: one entry per attainable pair. */
  cells: Cell[];
  vMax: number;
}

function buildModel(dist: BivariateDistribution, p: Params): Model {
  const domain = dist.domain(p);
  const [x0, x1] = domain.x;
  const [y0, y1] = domain.y;

  if (dist.discrete) {
    const xs: number[] = [];
    const ys: number[] = [];
    for (let x = x0; x <= x1; x++) xs.push(x);
    for (let y = y0; y <= y1; y++) ys.push(y);
    const cells: Cell[] = [];
    let vMax = 0;
    for (const x of xs) {
      for (const y of ys) {
        const value = dist.pdf(x, y, p);
        if (value > 0) {
          cells.push({ x, y, value });
          vMax = Math.max(vMax, value);
        }
      }
    }
    return {
      xs,
      ys,
      marginalX: xs.map((x) => dist.marginalX(x, p)),
      marginalY: ys.map((y) => dist.marginalY(y, p)),
      values: null,
      cells,
      vMax,
    };
  }

  const xs = Array.from({ length: GRID }, (_, i) => x0 + ((i + 0.5) / GRID) * (x1 - x0));
  const ys = Array.from({ length: GRID }, (_, j) => y0 + ((j + 0.5) / GRID) * (y1 - y0));
  const values = new Float64Array(GRID * GRID);
  let max = 0;
  for (let j = 0; j < GRID; j++) {
    for (let i = 0; i < GRID; i++) {
      const value = dist.pdf(xs[i], ys[j], p);
      values[j * GRID + i] = Number.isFinite(value) ? value : 0;
      if (Number.isFinite(value) && value > max) max = value;
    }
  }
  // Cap the colour scale when a boundary singularity would wash out everything else.
  const positive = Array.from(values).filter((v) => v > 0).sort((a, b) => a - b);
  const high = positive.length ? positive[Math.floor(positive.length * 0.995)] : 0;
  const vMax = high > 0 ? Math.min(max, 3 * high) : max;
  return {
    xs,
    ys,
    marginalX: xs.map((x) => dist.marginalX(x, p)),
    marginalY: ys.map((y) => dist.marginalY(y, p)),
    values,
    cells: [],
    vMax,
  };
}

export function BivariateChart({ dist, params, sample, conditionalX, ariaLabel }: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const [containerRef, width] = useElementWidth<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clipId = useId();
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);

  const discrete = dist.discrete === true;
  const model = useMemo(() => buildModel(dist, params), [dist, params]);
  const ramp = useMemo(() => makeRamp(RAMPS[theme]), [theme]);

  const size = clamp(Math.floor(width - LEFT - GAP - STRIP - PAD), 120, 470);
  const plotTop = PAD + STRIP + GAP;
  const totalWidth = LEFT + size + GAP + STRIP + PAD;
  const totalHeight = plotTop + size + BOTTOM;

  const domain = dist.domain(params);
  const pad = discrete ? 0.5 : 0;
  const x = scaleLinear().domain([domain.x[0] - pad, domain.x[1] + pad]).range([0, size]);
  const y = scaleLinear().domain([domain.y[0] - pad, domain.y[1] + pad]).range([size, 0]);
  const cell = discrete ? x(1) - x(0) : 0;
  const cellGap = cell >= 12 ? 2 : 1;

  // Conditional distribution of Y given X = conditionalX.
  const conditional = useMemo(() => {
    if (conditionalX === null) return null;
    const denominator = dist.marginalX(conditionalX, params);
    if (!(denominator > 0) || !Number.isFinite(denominator)) return model.ys.map(() => 0);
    return model.ys.map((yv) => dist.pdf(conditionalX, yv, params) / denominator);
  }, [dist, params, conditionalX, model]);

  const topMax = robustMax(model.marginalX, discrete) || 1;
  const sideMax =
    Math.max(
      robustMax(model.marginalY, discrete),
      conditional ? robustMax(conditional, discrete) : 0,
    ) || 1;
  const topScale = scaleLinear().domain([0, topMax * 1.08]).range([STRIP, 0]);
  const sideScale = scaleLinear().domain([0, sideMax * 1.08]).range([0, STRIP]);

  const contourPaths = useMemo(() => {
    if (!model.values || !(model.vMax > 0)) return [];
    const generator = contours()
      .size([GRID, GRID])
      .thresholds(CONTOUR_LEVELS.map((level) => level * model.vMax));
    return generator(Array.from(model.values)).map((shape) =>
      shape.coordinates
        .map((polygon) =>
          polygon
            .map(
              (ring) =>
                `M${ring
                  .map(
                    ([cx, cy]) =>
                      `${((cx / GRID) * size).toFixed(1)},${(size - (cy / GRID) * size).toFixed(1)}`,
                  )
                  .join('L')}Z`,
            )
            .join(''),
        )
        .join(''),
    );
  }, [model, size]);

  // Heatmap and sample points are painted on a canvas beneath the SVG.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width === 0) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    const context = canvas.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);

    if (model.values) {
      const image = new ImageData(GRID, GRID);
      for (let row = 0; row < GRID; row++) {
        const j = GRID - 1 - row;
        for (let i = 0; i < GRID; i++) {
          const [r, g, b] = ramp(model.values[j * GRID + i] / model.vMax);
          const offset = (row * GRID + i) * 4;
          image.data[offset] = r;
          image.data[offset + 1] = g;
          image.data[offset + 2] = b;
          image.data[offset + 3] = 255;
        }
      }
      const buffer = document.createElement('canvas');
      buffer.width = GRID;
      buffer.height = GRID;
      buffer.getContext('2d')?.putImageData(image, 0, 0);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      context.drawImage(buffer, 0, 0, GRID, GRID, 0, 0, canvas.width, canvas.height);
    } else {
      const side = Math.max(1, cell - cellGap) * dpr;
      for (const c of model.cells) {
        const [r, g, b] = ramp(c.value / model.vMax);
        context.fillStyle = `rgb(${r},${g},${b})`;
        context.fillRect(
          (x(c.x) - cell / 2 + cellGap / 2) * dpr,
          (y(c.y) - cell / 2 + cellGap / 2) * dpr,
          side,
          side,
        );
      }
    }

    if (sample) {
      const jitter = mulberry32(1);
      context.fillStyle = theme === 'dark' ? 'rgba(239,239,239,0.62)' : 'rgba(25,25,25,0.5)';
      const radius = (sample.length > 2000 ? 1.3 : 1.8) * dpr;
      for (let i = 0; i < sample.length; i += 2) {
        let sx = sample[i];
        let sy = sample[i + 1];
        if (discrete) {
          sx += (jitter() - 0.5) * 0.6;
          sy += (jitter() - 0.5) * 0.6;
        }
        const px = x(sx) * dpr;
        const py = y(sy) * dpr;
        if (px < 0 || py < 0 || px > canvas.width || py > canvas.height) continue;
        context.beginPath();
        context.arc(px, py, radius, 0, 2 * Math.PI);
        context.fill();
      }
    }
    // The scales are derived from the listed dependencies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, sample, size, theme, width, discrete, ramp]);

  const tickCount = Math.max(2, Math.floor(size / 70));
  const integerOnly = (ticks: number[]) => (discrete ? ticks.filter(Number.isInteger) : ticks);
  const xTicks = integerOnly(x.ticks(tickCount));
  const yTicks = integerOnly(y.ticks(tickCount));
  const [xLabel, yLabel] = dist.axisLabels ?? ['x', 'y'];

  const onMove = (event: PointerEvent<SVGRectElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    let hx = x.invert(event.clientX - rect.left);
    let hy = y.invert(event.clientY - rect.top);
    if (discrete) {
      hx = Math.round(hx);
      hy = Math.round(hy);
    }
    setHover({ x: hx, y: hy });
  };
  const hoverValue = hover ? dist.pdf(hover.x, hover.y, params) : 0;
  const showHover = hover !== null && (!discrete || hoverValue > 0);

  // Marginal curves (continuous) as line paths.
  const topPath = model.xs
    .map((xv, i) => `${i ? 'L' : 'M'}${x(xv).toFixed(1)},${topScale(model.marginalX[i]).toFixed(1)}`)
    .join('');
  const sidePathOf = (values: number[]) =>
    model.ys
      .map((yv, j) => `${j ? 'L' : 'M'}${sideScale(values[j]).toFixed(1)},${y(yv).toFixed(1)}`)
      .join('');
  const barThickness = clamp(cell * 0.6, 2, 24);

  const gradient = `linear-gradient(to right, ${RAMPS[theme].join(', ')})`;

  return (
    <div className="chart bivariate" ref={containerRef}>
      {width > 0 && (
        <div className="bivariate-stage" style={{ width: totalWidth, height: totalHeight }}>
          <canvas
            ref={canvasRef}
            style={{ left: LEFT, top: plotTop, width: size, height: size }}
            aria-hidden="true"
          />
          <svg width={totalWidth} height={totalHeight} role="img" aria-label={ariaLabel}>
            <defs>
              <clipPath id={`${clipId}-top`}>
                <rect width={size} height={STRIP} />
              </clipPath>
              <clipPath id={`${clipId}-side`}>
                <rect width={STRIP} height={size} />
              </clipPath>
            </defs>

            {/* Marginal distribution of X, above the plot. */}
            <g transform={`translate(${LEFT},${PAD})`}>
              <g clipPath={`url(#${clipId}-top)`}>
                {discrete ? (
                  model.xs.map((xv, i) => (
                    <rect
                      key={xv}
                      className="marginal-bar"
                      x={x(xv) - barThickness / 2}
                      y={topScale(model.marginalX[i])}
                      width={barThickness}
                      height={STRIP - topScale(model.marginalX[i])}
                    />
                  ))
                ) : (
                  <>
                    <path className="marginal-area" d={`${topPath}L${size},${STRIP}L0,${STRIP}Z`} />
                    <path className="chart-line" d={topPath} stroke="var(--series-1)" />
                  </>
                )}
              </g>
              <line className="chart-axis" x2={size} y1={STRIP} y2={STRIP} />
              <text className="chart-title" x={size - 4} y={10} textAnchor="end">
                {t('biv.marginalOf', { name: xLabel })}
              </text>
            </g>

            {/* Marginal distribution of Y, and the conditional slice, beside the plot. */}
            <g transform={`translate(${LEFT + size + GAP},${plotTop})`}>
              <g clipPath={`url(#${clipId}-side)`}>
                {discrete ? (
                  <>
                    {model.ys.map((yv, j) => (
                      <rect
                        key={yv}
                        className="marginal-bar"
                        x={0}
                        y={y(yv) - barThickness / 2}
                        width={sideScale(model.marginalY[j])}
                        height={barThickness}
                      />
                    ))}
                    {conditional &&
                      model.ys.map((yv, j) =>
                        conditional[j] > 0 ? (
                          <circle
                            key={yv}
                            className="chart-dot"
                            cx={sideScale(conditional[j])}
                            cy={y(yv)}
                            r={clamp(cell * 0.2, 2.5, 4.5)}
                            fill="var(--series-2)"
                          />
                        ) : null,
                      )}
                  </>
                ) : (
                  <>
                    <path
                      className="marginal-area"
                      d={`${sidePathOf(model.marginalY)}L0,0L0,${size}Z`}
                    />
                    <path
                      className="chart-line"
                      d={sidePathOf(model.marginalY)}
                      stroke="var(--series-1)"
                    />
                    {conditional && (
                      <path
                        className="chart-line"
                        d={sidePathOf(conditional)}
                        stroke="var(--series-2)"
                      />
                    )}
                  </>
                )}
              </g>
              <line className="chart-axis" y2={size} />
            </g>

            <g transform={`translate(${LEFT},${plotTop})`}>
              {contourPaths.map((d, i) => (
                <path key={i} className="contour" d={d} />
              ))}

              <rect className="plot-frame" width={size} height={size} />

              {xTicks.map((tick) => (
                <g key={tick} transform={`translate(${x(tick)},${size})`}>
                  <line className="chart-axis" y2={5} />
                  <text className="chart-tick" y={20} textAnchor="middle">
                    {formatNumber(tick)}
                  </text>
                </g>
              ))}
              {yTicks.map((tick) => (
                <g key={tick} transform={`translate(0,${y(tick)})`}>
                  <line className="chart-axis" x2={-5} />
                  <text className="chart-tick" x={-8} dy="0.32em" textAnchor="end">
                    {formatNumber(tick)}
                  </text>
                </g>
              ))}
              <text className="chart-title" x={size} y={size + 36} textAnchor="end">
                {xLabel}
              </text>
              <text className="chart-title" x={-LEFT + 6} y={-GAP + 2}>
                {yLabel}
              </text>

              {conditionalX !== null && (
                <line
                  className="conditional-line"
                  x1={x(conditionalX)}
                  x2={x(conditionalX)}
                  y1={0}
                  y2={size}
                />
              )}

              {showHover && hover && (
                <g pointerEvents="none">
                  {discrete ? (
                    <rect
                      className="cell-outline"
                      x={x(hover.x) - cell / 2}
                      y={y(hover.y) - cell / 2}
                      width={cell}
                      height={cell}
                    />
                  ) : (
                    <>
                      <line className="chart-crosshair" x1={x(hover.x)} x2={x(hover.x)} y2={size} />
                      <line className="chart-crosshair" y1={y(hover.y)} y2={y(hover.y)} x2={size} />
                    </>
                  )}
                </g>
              )}

              <rect
                className="chart-hit"
                width={size}
                height={size}
                onPointerMove={onMove}
                onPointerLeave={() => setHover(null)}
              />
            </g>
          </svg>

          {showHover && hover && (
            <div
              className="chart-tooltip"
              style={{
                top: plotTop + y(hover.y) + 12,
                left: LEFT + x(hover.x) + (x(hover.x) > size * 0.6 ? -12 : 12),
                transform: x(hover.x) > size * 0.6 ? 'translateX(-100%)' : undefined,
              }}
            >
              <div className="chart-tooltip-row">
                <strong>{formatNumber(hoverValue)}</strong>
                <span className="muted">{discrete ? t('biv.probability') : t('biv.density')}</span>
              </div>
              <div className="muted">
                {xLabel} = {formatNumber(hover.x, 3)}, {yLabel} = {formatNumber(hover.y, 3)}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="scale-legend" style={{ marginLeft: LEFT, maxWidth: size }}>
        <span>0</span>
        <span className="scale-bar" style={{ background: gradient }} />
        <span>{formatNumber(model.vMax, 3)}</span>
        <span className="muted">{discrete ? t('biv.probability') : t('biv.density')}</span>
      </div>
    </div>
  );
}
