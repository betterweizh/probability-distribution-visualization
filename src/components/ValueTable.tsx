import type { Params, UnivariateDistribution } from '../distributions/types';
import { useI18n } from '../i18n';
import { formatNumber, linspace } from '../math/numeric';

interface Props {
  dist: UnivariateDistribution;
  params: Params;
}

/** A plain table of the plotted values: the non-visual twin of the chart. */
export function ValueTable({ dist, params }: Props) {
  const { t } = useI18n();
  const discrete = dist.kind === 'discrete';
  const [d0, d1] = dist.domain(params);
  const xs: number[] = [];
  if (discrete) {
    for (let k = d0; k <= d1; k++) if (dist.pdf(k, params) > 0) xs.push(k);
  } else {
    xs.push(...linspace(d0, d1, 21));
  }

  return (
    <details className="value-table">
      <summary>{t('table.title')}</summary>
      <div className="value-table-scroll">
        <table className="mini-table">
          <thead>
            <tr>
              <th>{discrete ? 'k' : 'x'}</th>
              <th>{discrete ? 'P(X = k)' : 'f(x)'}</th>
              <th>{discrete ? 'P(X ≤ k)' : 'F(x)'}</th>
            </tr>
          </thead>
          <tbody>
            {xs.map((x) => (
              <tr key={x}>
                <td>{formatNumber(x)}</td>
                <td>{formatNumber(dist.pdf(x, params))}</td>
                <td>{formatNumber(dist.cdf(x, params))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
