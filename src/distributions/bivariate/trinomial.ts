import { roundTo } from '../../math/numeric';
import { lgamma } from '../../math/special';
import { binomialPmf } from '../discrete/binomial';
import type { BivariateDistribution } from '../types';

const tex = String.raw;

/** The third category must keep at least this much probability. */
const MIN_REST = 0.05;

/** Multinomial with three categories, shown through the counts of the first two. */
export const trinomial: BivariateDistribution = {
  id: 'trinomial',
  kind: 'bivariate',
  discrete: true,
  axisLabels: ['k₁', 'k₂'],
  variables: ['X_1', 'X_2'],
  params: [
    { key: 'n', symbol: 'n', min: 1, max: 30, step: 1, default: 12, integer: true },
    { key: 'p1', symbol: 'p_1', min: 0.05, max: 0.9, step: 0.01, default: 0.3 },
    { key: 'p2', symbol: 'p_2', min: 0.05, max: 0.9, step: 0.01, default: 0.4 },
  ],
  constrain: (p, changed) => {
    const excess = p.p1 + p.p2 - (1 - MIN_REST);
    if (excess <= 1e-9) return p;
    return changed === 'p2'
      ? { ...p, p1: roundTo(p.p1 - excess, 0.01) }
      : { ...p, p2: roundTo(p.p2 - excess, 0.01) };
  },
  domain: (p) => ({ x: [0, p.n], y: [0, p.n] }),
  pdf: (x, y, p) => {
    const z = p.n - x - y;
    if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || z < 0) return 0;
    return Math.exp(
      lgamma(p.n + 1) -
        lgamma(x + 1) -
        lgamma(y + 1) -
        lgamma(z + 1) +
        x * Math.log(p.p1) +
        y * Math.log(p.p2) +
        z * Math.log(1 - p.p1 - p.p2),
    );
  },
  marginalX: (x, p) => binomialPmf(x, p.n, p.p1),
  marginalY: (y, p) => binomialPmf(y, p.n, p.p2),
  sample: (rng, p) => {
    let x = 0;
    let y = 0;
    for (let i = 0; i < p.n; i++) {
      const u = rng();
      if (u < p.p1) x++;
      else if (u < p.p1 + p.p2) y++;
    }
    return [x, y];
  },
  stats: (p) => ({
    meanX: p.n * p.p1,
    meanY: p.n * p.p2,
    varX: p.n * p.p1 * (1 - p.p1),
    varY: p.n * p.p2 * (1 - p.p2),
    cov: -p.n * p.p1 * p.p2,
  }),
  formulas: {
    notation: tex`(X_1, X_2, X_3) \sim \operatorname{Multinomial}(n;\ p_1, p_2, p_3)`,
    parameters: tex`n \in \{1, 2, \dots\},\quad p_1, p_2, p_3 \ge 0,\quad p_1 + p_2 + p_3 = 1`,
    support: tex`k_1, k_2, k_3 \in \{0, \dots, n\},\quad k_1 + k_2 + k_3 = n \quad (\text{plotted: } x = k_1,\ y = k_2)`,
    pdf: tex`P(X_1 = k_1, X_2 = k_2) = \dfrac{n!}{k_1!\,k_2!\,(n-k_1-k_2)!}\; p_1^{k_1}\, p_2^{k_2}\, (1-p_1-p_2)^{\,n-k_1-k_2}`,
    marginals: tex`X_i \sim \operatorname{Bin}(n, p_i)`,
    conditional: tex`X_2 \mid X_1 = k_1 \ \sim\ \operatorname{Bin}\!\left(n-k_1,\ \dfrac{p_2}{1-p_1}\right)`,
    mean: tex`\mathbb{E}[X_i] = n p_i`,
    covariance: tex`\operatorname{Var}(X_i) = n p_i(1-p_i),\qquad \operatorname{Cov}(X_i, X_j) = -n p_i p_j`,
  },
};
