import { scaleLinear } from 'd3-scale';
import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { DistributionChart, type ChartSeries } from '../components/DistributionChart';
import { ParamControls } from '../components/ParamControls';
import { paramsTex } from '../components/Sections';
import { RichText, Tex } from '../components/Tex';
import { getDistribution } from '../distributions';
import { sampleMany, sanitizeParams } from '../distributions/core';
import type { Params, UnivariateDistribution } from '../distributions/types';
import { useElementWidth } from '../hooks';
import { useI18n } from '../i18n';
import type { UiKey } from '../i18n/types';
import { formatNumber, linspace, texNumber } from '../math/numeric';
import { mulberry32, randomSeed } from '../math/random';
import { normalPdf } from '../math/special';

interface Source {
  id: string;
  params: Params;
  note: UiKey;
}

const SOURCES: Source[] = [
  { id: 'uniform', params: { a: 0, b: 1 }, note: 'clt.note.uniform' },
  { id: 'exponential', params: { lambda: 1 }, note: 'clt.note.exponential' },
  { id: 'bernoulli', params: { p: 0.15 }, note: 'clt.note.bernoulli' },
  { id: 'beta', params: { alpha: 0.5, beta: 0.5 }, note: 'clt.note.beta' },
  { id: 'poisson', params: { lambda: 1.5 }, note: 'clt.note.poisson' },
  { id: 'lognormal', params: { mu: 0, sigma: 1 }, note: 'clt.note.lognormal' },
  { id: 'cauchy', params: { x0: 0, gamma: 1 }, note: 'clt.note.cauchy' },
];

const MAX_MEANS = 200000;
/** Half-width of the histogram, in standard errors of the sample mean. */
const ZOOM = 4.5;
/** An end of the source's support this many standard errors from the mean is still shown. */
const REACH = 20;
const MARGIN = { top: 30, right: 18, bottom: 40, left: 54 };

interface Bin {
  x0: number;
  x1: number;
  count: number;
  density: number;
}

/** The x-range of the histogram and the bins that divide it. */
interface Layout {
  range: [number, number];
  first: number;
  width: number;
  count: number;
}

/**
 * Lays out the bins over the wanted range. The sample mean of a discrete source
 * only takes the values k/n, so its bins are centred on them, and the range is
 * stretched to whole bins so that no bar is drawn past the axes.
 */
function histogramLayout([lo, hi]: [number, number], n: number, discrete: boolean): Layout {
  if (!discrete) return { range: [lo, hi], first: lo, width: (hi - lo) / 45, count: 45 };
  const firstAtom = Math.ceil(lo * n - 1e-9);
  const atoms = Math.max(1, Math.floor(hi * n + 1e-9) - firstAtom + 1);
  // Merge neighbouring values when there are too many for one bar each.
  const multiple = Math.ceil(atoms / 50);
  const width = multiple / n;
  const first = (firstAtom - 0.5) / n;
  const count = Math.ceil(atoms / multiple);
  return { range: [Math.min(lo, first), Math.max(hi, first + count * width)], first, width, count };
}

/** Histogram of sample means, and the number of means that lie outside its range. */
function binMeans(means: number[], layout: Layout): { bins: Bin[]; outside: number } {
  const { first, width, count } = layout;
  const total = means.length;
  if (total === 0) return { bins: [], outside: 0 };
  const counts = new Array<number>(count).fill(0);
  let outside = 0;
  for (const mean of means) {
    const index = Math.floor((mean - first) / width);
    if (index >= 0 && index < count) counts[index]++;
    else outside++;
  }
  const bins = counts.map((c, i) => ({
    x0: first + i * width,
    x1: first + (i + 1) * width,
    count: c,
    density: c / (total * width),
  }));
  return { bins, outside };
}


interface MeansChartProps {
  bins: Bin[];
  range: [number, number];
  /** Theoretical density of the sample mean. */
  curve: (x: number) => number;
  ariaLabel: string;
}

function MeansChart({ bins, range, curve, ariaLabel }: MeansChartProps) {
  const { t } = useI18n();
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const height = 300;
  const innerW = Math.max(10, width - MARGIN.left - MARGIN.right);
  const innerH = height - MARGIN.top - MARGIN.bottom;

  const xs = linspace(range[0], range[1], 241);
  const curveValues = xs.map(curve);
  const curveMax = Math.max(...curveValues);
  const barMax = Math.max(0, ...bins.map((bin) => bin.density));
  const yTop = Math.max(curveMax * 1.15, Math.min(barMax, curveMax * 2.2)) || 1;

  const x = scaleLinear().domain(range).range([0, innerW]);
  const y = scaleLinear().domain([0, yTop]).range([innerH, 0]);
  const tickCount = Math.max(2, Math.floor(innerW / 80));
  const xFormat = x.tickFormat(tickCount);
  const yFormat = y.tickFormat(5);
  const line = xs
    .map((value, i) => `${i ? 'L' : 'M'}${x(value).toFixed(1)},${y(curveValues[i]).toFixed(1)}`)
    .join('');

  const onMove = (event: PointerEvent<SVGRectElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const value = x.invert(event.clientX - rect.left);
    const index = bins.findIndex((bin) => value >= bin.x0 && value < bin.x1);
    setHover(index >= 0 ? index : null);
  };
  const hovered = hover !== null ? bins[hover] : undefined;
  const hoverPx = hovered ? x((hovered.x0 + hovered.x1) / 2) : 0;
  const onLeft = hoverPx > innerW * 0.6;

  return (
    <div className="chart" ref={ref}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={ariaLabel}>
          <g transform={`translate(${MARGIN.left},${MARGIN.top})`}>
            {y.ticks(5).map((tick) => (
              <g key={tick} transform={`translate(0,${y(tick)})`}>
                <line className="chart-grid" x2={innerW} />
                <text className="chart-tick" x={-8} dy="0.32em" textAnchor="end">
                  {yFormat(tick)}
                </text>
              </g>
            ))}
            {bins.map((bin, i) => {
              if (bin.count === 0) return null;
              const top = y(Math.min(bin.density, yTop));
              const left = x(bin.x0) + 0.5;
              const barWidth = Math.max(1, x(bin.x1) - x(bin.x0) - 1);
              return (
                <rect
                  key={i}
                  className={hover === i ? 'chart-sample hovered' : 'chart-sample'}
                  x={left}
                  y={top}
                  width={barWidth}
                  height={innerH - top}
                />
              );
            })}
            <path className="chart-line" d={line} stroke="var(--series-1)" />
            <line className="chart-axis" x2={innerW} y1={innerH} y2={innerH} />
            {x.ticks(tickCount).map((tick) => (
              <g key={tick} transform={`translate(${x(tick)},${innerH})`}>
                <line className="chart-axis" y2={5} />
                <text className="chart-tick" y={20} textAnchor="middle">
                  {xFormat(tick)}
                </text>
              </g>
            ))}
            <text className="chart-title" x={innerW} y={innerH + 36} textAnchor="end">
              {t('clt.axis')}
            </text>
            <text className="chart-title" x={-MARGIN.left + 6} y={-14}>
              {t('biv.density')}
            </text>
            <rect
              className="chart-hit"
              width={innerW}
              height={innerH}
              onPointerMove={onMove}
              onPointerLeave={() => setHover(null)}
            />
          </g>
        </svg>
      )}
      {hovered && (
        <div
          className="chart-tooltip"
          style={{
            top: MARGIN.top + 6,
            left: MARGIN.left + hoverPx + (onLeft ? -12 : 12),
            transform: onLeft ? 'translateX(-100%)' : undefined,
          }}
        >
          <div className="chart-tooltip-head">
            {formatNumber(hovered.x0, 3)} – {formatNumber(hovered.x1, 3)}
          </div>
          <div className="chart-tooltip-row">
            <span className="swatch-key" />
            <span>
              <strong>{hovered.count.toLocaleString()}</strong>{' '}
              <span className="muted">{t('clt.meansInBin')}</span>
            </span>
          </div>
          <div className="chart-tooltip-row">
            <span className="line-key" style={{ background: 'var(--series-1)' }} />
            <span>
              <strong>{formatNumber(curve((hovered.x0 + hovered.x1) / 2))}</strong>{' '}
              <span className="muted">{t('clt.theoryDensity')}</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export function CltPage() {
  const { t, content } = useI18n();
  const [sourceIndex, setSourceIndex] = useState(0);
  /** Parameters of the source; they start at the preset and follow the sliders. */
  const [params, setParams] = useState<Params>(SOURCES[0].params);
  const [n, setN] = useState(5);
  const [means, setMeans] = useState<number[]>([]);
  const rng = useRef(mulberry32(randomSeed()));

  const source = SOURCES[sourceIndex];
  const dist = getDistribution(source.id) as UnivariateDistribution;
  const stats = useMemo(() => dist.stats(params), [dist, params]);
  const regular = Number.isFinite(stats.variance);
  const mu = stats.mean;
  const se = Math.sqrt(stats.variance / n);
  const atPreset = dist.params.every((def) => params[def.key] === source.params[def.key]);

  // Means collected so far belong to the old settings, so every change starts afresh.
  const changeSource = (index: number) => {
    setSourceIndex(index);
    setParams(SOURCES[index].params);
    setMeans([]);
  };
  const changeParams = (next: Params, changed?: string) => {
    const clean = sanitizeParams(dist, next, changed);
    // A value that is clamped back to the current one changes nothing: keep the means.
    if (dist.params.every((def) => clean[def.key] === params[def.key])) return;
    setParams(clean);
    setMeans([]);
  };

  const layout = useMemo(() => {
    // Without a variance (the Cauchy) there is no standard error to zoom by.
    if (!regular) {
      return histogramLayout([params.x0 - 10 * params.gamma, params.x0 + 10 * params.gamma], n, false);
    }
    // A sample mean cannot leave the support of the source. While an end of the support
    // is near enough (small n), show all of it, so that no possible mean is left out.
    const [s0, s1] = dist.support(params);
    const lo = Math.min(mu - ZOOM * se, s0 >= mu - REACH * se ? s0 : Infinity);
    const hi = Math.max(mu + ZOOM * se, s1 <= mu + REACH * se ? s1 : -Infinity);
    return histogramLayout([lo, hi], n, dist.kind === 'discrete');
  }, [dist, params, n, regular, mu, se]);
  const range = layout.range;
  // The mean of n Cauchy variables has the same Cauchy distribution as each of them.
  const curve = (value: number) =>
    regular ? normalPdf((value - mu) / se) / se : dist.pdf(value, params);

  const { bins, outside } = useMemo(() => binMeans(means, layout), [means, layout]);

  const addMeans = (count: number) => {
    const draws = sampleMany(dist, params, count * n, rng.current);
    const added = new Array<number>(count);
    for (let i = 0; i < count; i++) {
      let sum = 0;
      for (let j = 0; j < n; j++) sum += draws[i * n + j];
      added[i] = sum / n;
    }
    setMeans((current) => current.concat(added).slice(-MAX_MEANS));
  };

  const observed = useMemo(() => {
    if (means.length === 0) return null;
    const mean = means.reduce((s, v) => s + v, 0) / means.length;
    const variance =
      means.length > 1
        ? means.reduce((s, v) => s + (v - mean) ** 2, 0) / (means.length - 1)
        : NaN;
    return { mean, sd: Math.sqrt(variance) };
  }, [means]);

  const sourceSeries = useMemo<ChartSeries[]>(
    () => [
      {
        id: 'source',
        params,
        color: 'var(--series-1)',
        label: paramsTex(dist.params, params),
      },
    ],
    [dist, params],
  );

  const theoryTex = regular
    ? String.raw`\bar{X}_n \approx \mathcal{N}\!\left(\mu,\ \dfrac{\sigma^2}{n}\right) = \mathcal{N}\!\left(${texNumber(
        mu,
      )},\ ${texNumber(se * se)}\right)`
    : String.raw`\bar{X}_n \sim \operatorname{Cauchy}(x_0, \gamma) = \operatorname{Cauchy}(${texNumber(
        params.x0,
      )}, ${texNumber(params.gamma)}) \quad \text{for every } n`;

  return (
    <article className="page">
      <header className="page-header">
        <p className="eyebrow">{t('nav.tools')}</p>
        <h1>{t('nav.clt')}</h1>
        <p className="lead">{t('clt.summary')}</p>
        <div className="intro">
          <p>
            <RichText>{t('clt.intro')}</RichText>
          </p>
          <Tex block>{String.raw`\sqrt{n}\,\dfrac{\bar{X}_n - \mu}{\sigma} \ \xrightarrow{\ d\ }\ \mathcal{N}(0, 1) \qquad \text{as } n \to \infty`}</Tex>
        </div>
      </header>

      <section className="explorer">
        <div className="explorer-main">
          <div className="card explorer-chart">
            <div className="toolbar">
              <ul className="legend legend-inline">
                <li>
                  <span className="swatch-key" />
                  {t('clt.legendMeans', { count: means.length.toLocaleString() })}
                </li>
                <li>
                  <span className="line-key" style={{ background: 'var(--series-1)' }} />
                  {regular ? t('clt.legendNormal') : t('clt.legendCauchy')}
                </li>
              </ul>
            </div>
            <MeansChart
              bins={bins}
              range={range}
              curve={curve}
              ariaLabel={t('clt.chartLabel')}
            />
            <Tex block>{theoryTex}</Tex>
            {/* The zoom note is about standard errors, which the Cauchy does not have. */}
            {(means.length === 0 || regular) && (
              <p className="hint">{means.length === 0 ? t('clt.empty') : t('clt.zoomNote')}</p>
            )}
            {outside > 0 && (
              <p className="hint">{t('clt.outside', { count: outside.toLocaleString() })}</p>
            )}
          </div>

          {/* Same card width and plot margins as the histogram above, so the two plots line up. */}
          <section className="card explorer-chart">
            <div className="panel-head">
              <h3>{t('clt.sourceTitle')}</h3>
              <span className="notation">
                <Tex>{sourceSeries[0].label}</Tex>
              </span>
            </div>
            <DistributionChart
              dist={dist}
              series={sourceSeries}
              mode="pdf"
              ariaLabel={content(source.id).name}
              compact
            />
          </section>
        </div>

        <div className="explorer-side">
          <section className="card panel">
            <div className="panel-head">
              <h3>{t('clt.setup')}</h3>
            </div>
            <label className="field">
              <span>{t('clt.source')}</span>
              <select
                value={sourceIndex}
                onChange={(event) => changeSource(Number(event.target.value))}
              >
                {SOURCES.map((option, index) => (
                  <option key={option.id} value={index}>
                    {content(option.id).name}
                  </option>
                ))}
              </select>
            </label>
            <p className="hint">
              <RichText>{t(source.note)}</RichText>
            </p>
            <ParamControls
              defs={dist.params}
              params={params}
              descriptions={content(source.id).params}
              onChange={(key, value) => changeParams({ ...params, [key]: value }, key)}
            />
            <div className="button-row">
              <button
                type="button"
                className="button button-small"
                disabled={atPreset}
                onClick={() => changeParams(source.params)}
              >
                {t('page.reset')}
              </button>
            </div>
            <div className="param divider">
              <label className="param-label" htmlFor="clt-n">
                <span className="param-symbol">
                  <Tex>n</Tex>
                </span>
                <span className="param-description">{t('clt.sampleSize')}</span>
              </label>
              <div className="param-inputs">
                <input
                  id="clt-n"
                  type="range"
                  min={1}
                  max={100}
                  step={1}
                  value={n}
                  onChange={(event) => {
                    setN(event.target.valueAsNumber);
                    setMeans([]);
                  }}
                />
                <input
                  type="number"
                  aria-labelledby="clt-n"
                  min={1}
                  max={100}
                  step={1}
                  value={n}
                  onChange={(event) => {
                    const value = Math.round(event.target.valueAsNumber);
                    if (value >= 1 && value <= 100) {
                      setN(value);
                      setMeans([]);
                    }
                  }}
                />
              </div>
            </div>
            <div className="button-row">
              <button type="button" className="button button-primary" onClick={() => addMeans(1)}>
                {t('clt.add', { count: 1 })}
              </button>
              <button type="button" className="button button-primary" onClick={() => addMeans(100)}>
                {t('clt.add', { count: 100 })}
              </button>
              <button
                type="button"
                className="button button-primary"
                onClick={() => addMeans(5000)}
              >
                {t('clt.add', { count: '5,000' })}
              </button>
              <button type="button" className="button" onClick={() => setMeans([])}>
                {t('sample.clear')}
              </button>
            </div>
          </section>

          <section className="card panel">
            <div className="panel-head">
              <h3>{t('clt.compare')}</h3>
            </div>
            <table className="mini-table">
              <thead>
                <tr>
                  <th />
                  <th>{t('sample.theory')}</th>
                  <th>{t('sample.observed')}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">{t('clt.meanOfMeans')}</th>
                  <td>{Number.isNaN(mu) ? t('attrs.undefined') : formatNumber(mu)}</td>
                  <td>{observed ? formatNumber(observed.mean) : '—'}</td>
                </tr>
                <tr>
                  <th scope="row">{t('clt.sdOfMeans')}</th>
                  <td>{Number.isNaN(se) ? t('attrs.undefined') : formatNumber(se)}</td>
                  <td>{observed ? formatNumber(observed.sd) : '—'}</td>
                </tr>
              </tbody>
            </table>
            <p className="hint">
              <RichText>{t('clt.compareHint')}</RichText>
            </p>
          </section>
        </div>
      </section>
    </article>
  );
}
