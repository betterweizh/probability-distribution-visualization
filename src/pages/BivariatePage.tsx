import { useMemo, useState } from 'react';
import { BivariateChart } from '../components/BivariateChart';
import { ParamControls } from '../components/ParamControls';
import { SamplingPanel } from '../components/SamplingPanel';
import {
  FormulaRow,
  PageHeader,
  ParameterNotes,
  ProseSections,
  RelatedDistributions,
} from '../components/Sections';
import { Tex } from '../components/Tex';
import { UsageCode } from '../components/UsageCode';
import type { BivariateDistribution, BivariateStats } from '../distributions/types';
import { useUrlParams } from '../hooks';
import { useI18n } from '../i18n';
import { clamp, formatNumber, roundTo } from '../math/numeric';
import { mulberry32, randomSeed } from '../math/random';

const SAMPLE_SIZES = [100, 500, 2000, 5000];

function sampleStats(sample: Float64Array): BivariateStats {
  const n = sample.length / 2;
  let sx = 0;
  let sy = 0;
  for (let i = 0; i < sample.length; i += 2) {
    sx += sample[i];
    sy += sample[i + 1];
  }
  const meanX = sx / n;
  const meanY = sy / n;
  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (let i = 0; i < sample.length; i += 2) {
    const dx = sample[i] - meanX;
    const dy = sample[i + 1] - meanY;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
  }
  return { meanX, meanY, varX: sxx / (n - 1), varY: syy / (n - 1), cov: sxy / (n - 1) };
}

const correlation = (s: BivariateStats) => s.cov / Math.sqrt(s.varX * s.varY);

export function BivariatePage({ dist }: { dist: BivariateDistribution }) {
  const { t, content } = useI18n();
  const text = content(dist.id);
  const { params, setParam, resetParams } = useUrlParams(dist);
  const [sampleSize, setSampleSize] = useState(500);
  const [seed, setSeed] = useState<number | null>(null);
  const [showConditional, setShowConditional] = useState(false);
  const [sliceFraction, setSliceFraction] = useState(0.65);

  const stats = useMemo(() => dist.stats(params), [dist, params]);
  const sample = useMemo(() => {
    if (seed === null) return null;
    const rng = mulberry32(seed);
    const out = new Float64Array(sampleSize * 2);
    for (let i = 0; i < sampleSize; i++) {
      const [x, y] = dist.sample(rng, params);
      out[2 * i] = x;
      out[2 * i + 1] = y;
    }
    return out;
  }, [dist, params, sampleSize, seed]);
  const observed = useMemo(() => (sample ? sampleStats(sample) : null), [sample]);

  // The slice position is stored as a fraction of the x-range, so it survives domain changes.
  const [x0, x1] = dist.domain(params).x;
  const sliceStep = dist.discrete ? 1 : roundTo((x1 - x0) / 200, 0.001);
  const sliceX = clamp(roundTo(x0 + sliceFraction * (x1 - x0), sliceStep), x0, x1);

  const [nameX, nameY] = dist.variables ?? ['X', 'Y'];
  const moments: { label: string; theory: number; observed?: number }[] = [
    { label: String.raw`\mathbb{E}[${nameX}]`, theory: stats.meanX, observed: observed?.meanX },
    { label: String.raw`\mathbb{E}[${nameY}]`, theory: stats.meanY, observed: observed?.meanY },
    { label: String.raw`\operatorname{Var}(${nameX})`, theory: stats.varX, observed: observed?.varX },
    { label: String.raw`\operatorname{Var}(${nameY})`, theory: stats.varY, observed: observed?.varY },
    {
      label: String.raw`\operatorname{Cov}(${nameX}, ${nameY})`,
      theory: stats.cov,
      observed: observed?.cov,
    },
    {
      label: String.raw`\operatorname{Corr}(${nameX}, ${nameY})`,
      theory: correlation(stats),
      observed: observed ? correlation(observed) : undefined,
    },
  ];
  const formatStat = (value: number): string =>
    Number.isNaN(value) ? t('attrs.undefined') : formatNumber(value);

  return (
    <article className="page">
      <PageHeader dist={dist} />

      <section className="explorer">
        <div className="card explorer-chart">
          <div className="toolbar">
            <ul className="legend legend-inline">
              <li>
                <span className="line-key" style={{ background: 'var(--series-1)' }} />
                {t('biv.marginals')}
              </li>
              {showConditional && (
                <li>
                  <span className="line-key" style={{ background: 'var(--series-2)' }} />
                  <Tex>{String.raw`${nameY} \mid ${nameX} = ${formatNumber(sliceX).replace('−', '-')}`}</Tex>
                </li>
              )}
              {sample && (
                <li>
                  <span className="dot-key" />
                  {t('sample.legend', { n: sampleSize.toLocaleString() })}
                </li>
              )}
            </ul>
            <div className="toolbar-actions">
              <button type="button" className="button" onClick={resetParams}>
                {t('page.reset')}
              </button>
            </div>
          </div>
          <BivariateChart
            dist={dist}
            params={params}
            sample={sample}
            conditionalX={showConditional ? sliceX : null}
            ariaLabel={text.name}
          />
          <p className="hint">{dist.discrete ? t('biv.hintDiscrete') : t('biv.hint')}</p>
        </div>

        <div className="explorer-side">
          <section className="card panel">
            <div className="panel-head">
              <h3>{t('page.parameters')}</h3>
            </div>
            <ParamControls
              defs={dist.params}
              params={params}
              descriptions={text.params}
              onChange={setParam}
            />
          </section>

          <section className="card panel">
            <div className="panel-head">
              <h3>{t('biv.conditionalTitle')}</h3>
              <label className="check">
                <input
                  type="checkbox"
                  checked={showConditional}
                  onChange={(event) => setShowConditional(event.target.checked)}
                />
                {t('calc.show')}
              </label>
            </div>
            <div className="param">
              <label className="param-label" htmlFor="slice">
                <span className="param-symbol">
                  <Tex>{String.raw`${nameX} = ${formatNumber(sliceX).replace('−', '-')}`}</Tex>
                </span>
              </label>
              <div className="param-inputs">
                <input
                  id="slice"
                  type="range"
                  min={x0}
                  max={x1}
                  step={sliceStep}
                  value={sliceX}
                  disabled={!showConditional}
                  onChange={(event) =>
                    setSliceFraction((event.target.valueAsNumber - x0) / (x1 - x0))
                  }
                />
              </div>
            </div>
            <p className="hint">{t('biv.conditionalHint')}</p>
          </section>
        </div>
      </section>

      <SamplingPanel
        sizes={SAMPLE_SIZES}
        size={sampleSize}
        onSizeChange={setSampleSize}
        hasSample={sample !== null}
        onDraw={() => setSeed(randomSeed())}
        onClear={() => setSeed(null)}
        hint={t('biv.sampleHint')}
        rows={[]}
      />

      <section className="card">
        <h2>{t('biv.momentsTitle')}</h2>
        <div className="table-scroll">
          <table className="attributes">
            <thead>
              <tr>
                <th>{t('attrs.attribute')}</th>
                <th>{t('sample.theory')}</th>
                {observed && <th>{t('sample.legend', { n: sampleSize.toLocaleString() })}</th>}
              </tr>
            </thead>
            <tbody>
              {moments.map((row) => (
                <tr key={row.label}>
                  <th scope="row">
                    <Tex>{row.label}</Tex>
                  </th>
                  <td className="numeric">{formatStat(row.theory)}</td>
                  {observed && (
                    <td className="numeric">
                      {row.observed === undefined ? '' : formatNumber(row.observed)}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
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
          <FormulaRow label={dist.discrete ? t('formulas.jointPmf') : t('formulas.jointPdf')}>
            <Tex block>{dist.formulas.pdf}</Tex>
          </FormulaRow>
          <FormulaRow label={t('formulas.marginals')}>
            <Tex block>{dist.formulas.marginals}</Tex>
          </FormulaRow>
          <FormulaRow label={t('formulas.conditional')}>
            <Tex block>{dist.formulas.conditional}</Tex>
          </FormulaRow>
          <FormulaRow label={t('attrs.mean')}>
            <Tex block>{dist.formulas.mean}</Tex>
          </FormulaRow>
          <FormulaRow label={t('formulas.covariance')}>
            <Tex block>{dist.formulas.covariance}</Tex>
          </FormulaRow>
        </dl>
      </section>

      <ProseSections dist={dist} />
      <RelatedDistributions dist={dist} />
      <UsageCode dist={dist} />
    </article>
  );
}
