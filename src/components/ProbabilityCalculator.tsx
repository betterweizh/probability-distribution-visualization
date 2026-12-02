import { useState } from 'react';
import { intervalProbability, quantile } from '../distributions/core';
import type { Interval, IntervalType, Params, UnivariateDistribution } from '../distributions/types';
import { useI18n } from '../i18n';
import { formatNumber } from '../math/numeric';
import { Tex } from './Tex';

interface Props {
  dist: UnivariateDistribution;
  params: Params;
  interval: Interval;
  onChange: (interval: Interval) => void;
  visible: boolean;
  onVisibleChange: (visible: boolean) => void;
}

const TYPES: IntervalType[] = ['between', 'left', 'right', 'outside'];

function texNumber(value: number): string {
  return formatNumber(value).replace('−', '-');
}

/** The event as a LaTeX expression, e.g. P(-1 ≤ X ≤ 1). */
function eventTex({ type, a, b }: Interval): string {
  const lo = texNumber(Math.min(a, b));
  const hi = texNumber(Math.max(a, b));
  switch (type) {
    case 'left':
      return String.raw`P(X \le ${texNumber(b)})`;
    case 'right':
      return String.raw`P(X \ge ${texNumber(a)})`;
    case 'outside':
      return String.raw`P(X < ${lo} \ \text{or}\ X > ${hi})`;
    default:
      return String.raw`P(${lo} \le X \le ${hi})`;
  }
}

export function ProbabilityCalculator({
  dist,
  params,
  interval,
  onChange,
  visible,
  onVisibleChange,
}: Props) {
  const { t } = useI18n();
  const [level, setLevel] = useState(0.95);
  const discrete = dist.kind === 'discrete';
  const step = discrete ? 1 : 0.01;
  const probability = intervalProbability(dist, params, interval);
  const usesA = interval.type !== 'left';
  const usesB = interval.type !== 'right';
  const validLevel = level > 0 && level < 1;

  const setBound = (key: 'a' | 'b', value: number) => {
    if (Number.isNaN(value)) return;
    onChange({ ...interval, [key]: discrete ? Math.round(value) : value });
  };

  return (
    <section className="card panel">
      <div className="panel-head">
        <h3>{t('calc.title')}</h3>
        <label className="check">
          <input
            type="checkbox"
            checked={visible}
            onChange={(event) => onVisibleChange(event.target.checked)}
          />
          {t('calc.show')}
        </label>
      </div>

      <div className="field-row">
        <label className="field field-wide">
          <span>{t('calc.event')}</span>
          <select
            value={interval.type}
            onChange={(event) => onChange({ ...interval, type: event.target.value as IntervalType })}
          >
            {TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`calc.type.${type}`)}
              </option>
            ))}
          </select>
        </label>
        {usesA && (
          <label className="field">
            <span>a</span>
            <input
              type="number"
              step={step}
              value={interval.a}
              onChange={(event) => setBound('a', event.target.valueAsNumber)}
            />
          </label>
        )}
        {usesB && (
          <label className="field">
            <span>b</span>
            <input
              type="number"
              step={step}
              value={interval.b}
              onChange={(event) => setBound('b', event.target.valueAsNumber)}
            />
          </label>
        )}
      </div>

      <p className="result" aria-live="polite">
        <Tex>{`${eventTex(interval)} = ${texNumber(probability)}`}</Tex>
      </p>
      <p className="hint">{t('calc.hint')}</p>

      <div className="field-row divider">
        <label className="field field-narrow">
          <span>{t('calc.quantileLevel')}</span>
          <input
            type="number"
            min={0.001}
            max={0.999}
            step={0.01}
            value={level}
            onChange={(event) => setLevel(event.target.valueAsNumber)}
          />
        </label>
        <p className="result result-inline" aria-live="polite">
          {validLevel ? (
            <Tex>{String.raw`P(X \le ${texNumber(quantile(dist, level, params))}) ${
              discrete ? String.raw`\ge` : '='
            } ${texNumber(level)}`}</Tex>
          ) : (
            <span className="muted">{t('calc.quantileInvalid')}</span>
          )}
        </p>
      </div>
      <p className="hint">{t('calc.quantileHint')}</p>
    </section>
  );
}
