import { useMemo, useState } from 'react';
import { DistributionChart, type ChartMode, type ChartSeries } from '../components/DistributionChart';
import { ParamControls } from '../components/ParamControls';
import { ProbabilityCalculator } from '../components/ProbabilityCalculator';
import { SamplingPanel } from '../components/SamplingPanel';
import {
  FormulaRow,
  PageHeader,
  ParameterNotes,
  ProseSections,
  RelatedDistributions,
  paramsTex,
} from '../components/Sections';
import { Tex } from '../components/Tex';
import { ValueTable } from '../components/ValueTable';
import { fullStats, quantile, sampleMany } from '../distributions/core';
import type { Interval, Params, Stats, UnivariateDistribution } from '../distributions/types';
import { useUrlParams } from '../hooks';
import { useI18n } from '../i18n';
import type { UiKey } from '../i18n/types';
import { clamp, formatNumber } from '../math/numeric';
import { mulberry32, randomSeed } from '../math/random';

const MAX_PINNED = 3;
const SAMPLE_SIZES = [10, 100, 1000, 10000];

interface Pinned {
  /** Colour slot (2–4); it stays with the curve when other pins are removed. */
  slot: number;
  params: Params;
}

/** Start the probability calculator at about one standard deviation around the mean. */
function initialInterval(dist: UnivariateDistribution, p: Params): Interval {
  const stats = dist.stats(p);
  const sd = Math.sqrt(stats.variance);
  const [d0, d1] = dist.domain(p);
  let a = quantile(dist, 0.25, p);
  let b = quantile(dist, 0.75, p);
  if (Number.isFinite(stats.mean) && Number.isFinite(sd) && sd > 0) {
    a = stats.mean - sd;
    b = stats.mean + sd;
  }
  a = clamp(a, d0, d1);
  b = clamp(b, d0, d1);
  if (dist.kind === 'discrete') {
    a = Math.ceil(a - 1e-9);
    b = Math.floor(b + 1e-9);
    if (a > b) a = b = clamp(Math.round(stats.mean), d0, d1);
  } else {
    a = Number(a.toFixed(2));
    b = Number(b.toFixed(2));
  }
  return { type: 'between', a, b };
}

function sameParams(a: Params, b: Params): boolean {
  return Object.keys(a).every((key) => a[key] === b[key]);
}

function sampleMoments(sample: Float64Array): { mean: number; variance: number } {
  const n = sample.length;
  let sum = 0;
  for (const value of sample) sum += value;
  const mean = sum / n;
  let squares = 0;
  for (const value of sample) squares += (value - mean) ** 2;
  return { mean, variance: n > 1 ? squares / (n - 1) : NaN };
}

export function UnivariatePage({ dist }: { dist: UnivariateDistribution }) {
  const { t, content } = useI18n();
  const text = content(dist.id);
  const discrete = dist.kind === 'discrete';

  const { params, setParam, replaceParams, resetParams } = useUrlParams(dist);
  const [mode, setMode] = useState<ChartMode>('pdf');
  const [pinned, setPinned] = useState<Pinned[]>([]);
  const [interval, setRange] = useState<Interval>(() => initialInterval(dist, params));
  const [showInterval, setShowInterval] = useState(true);
  const [sampleSize, setSampleSize] = useState(1000);
  const [seed, setSeed] = useState<number | null>(null);

  const stats = useMemo(() => fullStats(dist, params), [dist, params]);
  const sample = useMemo(
    () => (seed === null ? null : sampleMany(dist, params, sampleSize, mulberry32(seed))),
    [dist, params, sampleSize, seed],
  );
  const observed = useMemo(() => (sample ? sampleMoments(sample) : null), [sample]);

  const series = useMemo<ChartSeries[]>(
    () => [
      { id: 'live', params, color: 'var(--series-1)', label: paramsTex(dist.params, params) },
      ...pinned.map((pin) => ({
        id: `pin-${pin.slot}`,
        params: pin.params,
        color: `var(--series-${pin.slot})`,
        label: paramsTex(dist.params, pin.params),
      })),
    ],
    [dist, params, pinned],
  );

  const canPin =
    pinned.length < MAX_PINNED && !pinned.some((pin) => sameParams(pin.params, params));
  const pinCurrent = () => {
    const used = new Set(pinned.map((pin) => pin.slot));
    const slot = [2, 3, 4].find((candidate) => !used.has(candidate));
    if (slot !== undefined) setPinned([...pinned, { slot, params }]);
  };

  const formatMode = (mode: Stats['mode']): string => {
    if (typeof mode === 'string') return mode;
    if (Array.isArray(mode)) return mode.map((m) => formatNumber(m)).join(', ');
    return formatNumber(mode);
  };
  const formatStat = (value: number): string =>
    Number.isNaN(value) ? t('attrs.undefined') : formatNumber(value);

  const attributes: { key: UiKey; formula: string; value: string }[] = [
    { key: 'attrs.mean', formula: dist.formulas.mean, value: formatStat(stats.mean) },
    { key: 'attrs.variance', formula: dist.formulas.variance, value: formatStat(stats.variance) },
    {
      key: 'attrs.sd',
      formula: String.raw`\sqrt{\operatorname{Var}(X)}`,
      value: formatStat(stats.sd),
    },
    { key: 'attrs.skewness', formula: dist.formulas.skewness, value: formatStat(stats.skewness) },
    { key: 'attrs.kurtosis', formula: dist.formulas.kurtosis, value: formatStat(stats.kurtosis) },
    { key: 'attrs.median', formula: dist.formulas.median, value: formatStat(stats.median) },
    { key: 'attrs.mode', formula: dist.formulas.mode, value: formatMode(stats.mode) },
    { key: 'attrs.entropy', formula: dist.formulas.entropy, value: formatStat(stats.entropy) },
    { key: 'attrs.mgf', formula: dist.formulas.mgf, value: '' },
  ];

  const densityLabel = discrete ? t('page.pmf') : t('page.pdf');

  return (
    <article className="page">
      <PageHeader dist={dist} />

      <section className="explorer">
        <div className="card explorer-chart">
          <div className="toolbar">
            <div className="segmented" role="group" aria-label={t('page.view')}>
              {(['pdf', 'cdf'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={mode === option}
                  onClick={() => setMode(option)}
                >
                  {option === 'pdf' ? densityLabel : t('page.cdf')}
                </button>
              ))}
            </div>
            <div className="toolbar-actions">
              <button type="button" className="button" onClick={pinCurrent} disabled={!canPin}>
                {t('page.pin')}
              </button>
              <button type="button" className="button" onClick={resetParams}>
                {t('page.reset')}
              </button>
            </div>
          </div>

          {(pinned.length > 0 || sample) && (
            <ul className="legend">
              <li>
                <span className="line-key" style={{ background: 'var(--series-1)' }} />
                <span className="muted">{t('page.current')}:</span>
                <Tex>{series[0].label}</Tex>
              </li>
              {pinned.map((pin) => (
                <li key={pin.slot}>
                  <span className="line-key" style={{ background: `var(--series-${pin.slot})` }} />
                  <button
                    type="button"
                    className="legend-link"
                    title={t('page.restore')}
                    onClick={() => replaceParams(pin.params)}
                  >
                    <Tex>{paramsTex(dist.params, pin.params)}</Tex>
                  </button>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={t('page.unpin')}
                    title={t('page.unpin')}
                    onClick={() => setPinned(pinned.filter((other) => other.slot !== pin.slot))}
                  >
                    ×
                  </button>
                </li>
              ))}
              {sample && (
                <li>
                  <span className="swatch-key" />
                  {t('sample.legend', { n: sampleSize.toLocaleString() })}
                </li>
              )}
            </ul>
          )}

          <DistributionChart
            dist={dist}
            series={series}
            mode={mode}
            interval={showInterval ? interval : null}
            onIntervalChange={setRange}
            sample={sample}
            ariaLabel={`${text.name}: ${mode === 'pdf' ? densityLabel : t('page.cdf')}`}
          />
          <p className="hint">{t('page.pinHint')}</p>
          <ValueTable dist={dist} params={params} />
        </div>

        <div className="explorer-side">
          <section className="card panel">
            <div className="panel-head">
              <h3>{t('page.parameters')}</h3>
              <span className="notation">
                <Tex>{dist.formulas.notation}</Tex>
              </span>
            </div>
            <ParamControls
              defs={dist.params}
              params={params}
              descriptions={text.params}
              onChange={setParam}
            />
          </section>

          <ProbabilityCalculator
            dist={dist}
            params={params}
            interval={interval}
            onChange={setRange}
            visible={showInterval}
            onVisibleChange={setShowInterval}
          />

          <SamplingPanel
            sizes={SAMPLE_SIZES}
            size={sampleSize}
            onSizeChange={setSampleSize}
            hasSample={sample !== null}
            onDraw={() => setSeed(randomSeed())}
            onClear={() => setSeed(null)}
            hint={t('sample.hint')}
            rows={
              observed
                ? [
                    { label: t('attrs.mean'), theory: stats.mean, observed: observed.mean },
                    {
                      label: t('attrs.variance'),
                      theory: stats.variance,
                      observed: observed.variance,
                    },
                  ]
                : []
            }
          />
        </div>
      </section>

      <section className="card">
        <h2>{t('formulas.title')}</h2>
        <dl className="formulas">
          <FormulaRow label={t('formulas.notation')}>
            <Tex block>{dist.formulas.notation}</Tex>
          </FormulaRow>
          <FormulaRow label={t('formulas.parameters')}>
            <Tex block>{dist.formulas.parameters}</Tex>
            <ParameterNotes dist={dist} />
          </FormulaRow>
          <FormulaRow label={t('formulas.support')}>
            <Tex block>{dist.formulas.support}</Tex>
          </FormulaRow>
          <FormulaRow label={discrete ? t('formulas.pmf') : t('formulas.pdf')}>
            <Tex block>{dist.formulas.pdf}</Tex>
          </FormulaRow>
          <FormulaRow label={t('formulas.cdf')}>
            <Tex block>{dist.formulas.cdf}</Tex>
          </FormulaRow>
        </dl>
      </section>

      <section className="card">
        <h2>{t('attrs.title')}</h2>
        <div className="table-scroll">
          <table className="attributes">
            <thead>
              <tr>
                <th>{t('attrs.attribute')}</th>
                <th>{t('attrs.formula')}</th>
                <th>
                  {t('attrs.value')}
                  <span className="muted th-note">
                    <Tex>{series[0].label}</Tex>
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {attributes.map((row) => (
                <tr key={row.key}>
                  <th scope="row">{t(row.key)}</th>
                  <td>
                    <Tex>{row.formula}</Tex>
                  </td>
                  <td className="numeric">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hint">{t('attrs.note')}</p>
      </section>

      <ProseSections dist={dist} />
      <RelatedDistributions dist={dist} />
    </article>
  );
}
