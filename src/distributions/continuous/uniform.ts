import { roundTo } from '../../math/numeric';
import type { UnivariateDistribution } from '../types';

const tex = String.raw;

export const uniform: UnivariateDistribution = {
  id: 'uniform',
  kind: 'continuous',
  params: [
    { key: 'a', symbol: 'a', min: -5, max: 4.9, step: 0.1, default: 0 },
    { key: 'b', symbol: 'b', min: -4.9, max: 5, step: 0.1, default: 1 },
  ],
  constrain: (p, changed) => {
    if (p.a < p.b) return p;
    return changed === 'b' ? { ...p, a: roundTo(p.b - 0.1, 0.1) } : { ...p, b: roundTo(p.a + 0.1, 0.1) };
  },
  support: (p) => [p.a, p.b],
  domain: () => [-6, 6],
  pdf: (x, p) => (x >= p.a && x <= p.b ? 1 / (p.b - p.a) : 0),
  cdf: (x, p) => (x <= p.a ? 0 : x >= p.b ? 1 : (x - p.a) / (p.b - p.a)),
  quantile: (q, p) => p.a + q * (p.b - p.a),
  stats: (p) => ({
    mean: (p.a + p.b) / 2,
    variance: (p.b - p.a) ** 2 / 12,
    skewness: 0,
    kurtosis: -6 / 5,
    mode: `[${p.a}, ${p.b}]`,
  }),
  formulas: {
    notation: tex`X \sim \mathcal{U}(a, b)`,
    parameters: tex`-\infty < a < b < \infty`,
    support: tex`x \in [a, b]`,
    pdf: tex`f(x) = \begin{cases} \dfrac{1}{b-a} & a \le x \le b \\[4pt] 0 & \text{otherwise} \end{cases}`,
    cdf: tex`F(x) = \begin{cases} 0 & x < a \\[2pt] \dfrac{x-a}{b-a} & a \le x \le b \\[6pt] 1 & x > b \end{cases}`,
    mean: tex`\dfrac{a+b}{2}`,
    variance: tex`\dfrac{(b-a)^2}{12}`,
    skewness: tex`0`,
    kurtosis: tex`-\dfrac{6}{5}`,
    median: tex`\dfrac{a+b}{2}`,
    mode: tex`\text{any } x \in [a, b]`,
    entropy: tex`\ln(b-a)`,
    mgf: tex`\dfrac{e^{tb}-e^{ta}}{t(b-a)}`,
  },
};
