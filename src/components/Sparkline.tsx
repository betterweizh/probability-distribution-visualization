import { memo } from 'react';
import { defaultParams, quantile } from '../distributions/core';
import type { Distribution } from '../distributions/types';
import { linspace } from '../math/numeric';

const WIDTH = 132;
const HEIGHT = 46;

/** A tiny, non-interactive preview of a distribution at its default parameters. */
export const Sparkline = memo(function Sparkline({ dist }: { dist: Distribution }) {
  const p = defaultParams(dist);

  if (dist.kind === 'bivariate') {
    const n = 16;
    const domain = dist.domain(p);
    const stats = dist.stats(p);
    // Zoom in on the bulk of a continuous distribution, so the thumbnail shows its shape.
    const zoom = (range: [number, number], mean: number, variance: number): [number, number] => {
      const sd = Math.sqrt(variance);
      if (dist.discrete || !Number.isFinite(mean) || !Number.isFinite(sd)) return range;
      return [Math.max(range[0], mean - 2.6 * sd), Math.min(range[1], mean + 2.6 * sd)];
    };
    const x = zoom(domain.x, stats.meanX, stats.varX);
    const y = zoom(domain.y, stats.meanY, stats.varY);
    const stepX = dist.discrete ? 1 : (x[1] - x[0]) / n;
    const stepY = dist.discrete ? 1 : (y[1] - y[0]) / n;
    const columns = dist.discrete ? x[1] - x[0] + 1 : n;
    const rows = dist.discrete ? y[1] - y[0] + 1 : n;
    const cells: { i: number; j: number; value: number }[] = [];
    let max = 0;
    for (let i = 0; i < columns; i++) {
      for (let j = 0; j < rows; j++) {
        const cx = dist.discrete ? x[0] + i : x[0] + (i + 0.5) * stepX;
        const cy = dist.discrete ? y[0] + j : y[0] + (j + 0.5) * stepY;
        const value = dist.pdf(cx, cy, p);
        if (value > 0 && Number.isFinite(value)) {
          cells.push({ i, j, value });
          max = Math.max(max, value);
        }
      }
    }
    const side = HEIGHT / rows;
    const left = 0;
    return (
      <svg className="sparkline" width={WIDTH} height={HEIGHT} aria-hidden="true">
        {cells.map((cell) => (
          <rect
            key={`${cell.i},${cell.j}`}
            x={left + cell.i * side}
            y={HEIGHT - (cell.j + 1) * side}
            width={side}
            height={side}
            fill="var(--series-1)"
            opacity={Math.min(1, cell.value / max)}
          />
        ))}
      </svg>
    );
  }

  const [d0, d1] = dist.domain(p);
  if (dist.kind === 'discrete') {
    const last = Math.min(d1, d0 + 24);
    const ks: number[] = [];
    for (let k = d0; k <= last; k++) ks.push(k);
    const values = ks.map((k) => dist.pdf(k, p));
    const max = Math.max(...values);
    const slot = WIDTH / ks.length;
    const barWidth = Math.min(8, Math.max(2, slot - 2));
    return (
      <svg className="sparkline" width={WIDTH} height={HEIGHT} aria-hidden="true">
        {ks.map((k, i) => {
          const h = (values[i] / max) * (HEIGHT - 4);
          return (
            <rect
              key={k}
              x={i * slot + (slot - barWidth) / 2}
              y={HEIGHT - h}
              width={barWidth}
              height={h}
              rx={Math.min(2, barWidth / 2)}
              fill="var(--series-1)"
            />
          );
        })}
      </svg>
    );
  }

  const lo = Math.max(d0, quantile(dist, 0.004, p));
  const hi = Math.min(d1, quantile(dist, 0.996, p));
  const xs = linspace(lo, hi, 60);
  const values = xs.map((x) => dist.pdf(x, p)).map((v) => (Number.isFinite(v) ? v : 0));
  const max = Math.max(...values);
  const line = xs
    .map((_, i) => {
      const px = (i / (xs.length - 1)) * WIDTH;
      const py = HEIGHT - 1 - (values[i] / max) * (HEIGHT - 5);
      return `${i ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join('');
  return (
    <svg className="sparkline" width={WIDTH} height={HEIGHT} aria-hidden="true">
      <path d={`${line}L${WIDTH},${HEIGHT}L0,${HEIGHT}Z`} fill="var(--series-1)" opacity={0.12} />
      <path d={line} fill="none" stroke="var(--series-1)" strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
});
