import type { Params, UnivariateDistribution } from '../types';

const tex = String.raw;

const count = (p: Params) => p.b - p.a + 1;

export const discreteUniform: UnivariateDistribution = {
  id: 'discrete-uniform',
  kind: 'discrete',
  params: [
    { key: 'a', symbol: 'a', min: 0, max: 20, step: 1, default: 1, integer: true },
    { key: 'b', symbol: 'b', min: 0, max: 20, step: 1, default: 6, integer: true },
  ],
  constrain: (p, changed) => {
    if (p.a <= p.b) return p;
    return changed === 'b' ? { ...p, a: p.b } : { ...p, b: p.a };
  },
  support: (p) => [p.a, p.b],
  domain: () => [0, 20],
  pdf: (k, p) => (Number.isInteger(k) && k >= p.a && k <= p.b ? 1 / count(p) : 0),
  cdf: (x, p) => (x < p.a ? 0 : x >= p.b ? 1 : (Math.floor(x) - p.a + 1) / count(p)),
  quantile: (q, p) => Math.min(p.b, Math.max(p.a, p.a + Math.ceil(q * count(p) - 1e-9) - 1)),
  stats: (p) => {
    const n = count(p);
    return {
      mean: (p.a + p.b) / 2,
      variance: (n * n - 1) / 12,
      skewness: n > 1 ? 0 : NaN,
      kurtosis: n > 1 ? (-6 * (n * n + 1)) / (5 * (n * n - 1)) : NaN,
      mode: n > 1 ? `{${p.a}, …, ${p.b}}` : p.a,
    };
  },
  formulas: {
    notation: tex`X \sim \mathcal{U}\{a, b\}`,
    parameters: tex`a \le b \ \text{integers},\quad n = b - a + 1`,
    support: tex`k \in \{a, a+1, \dots, b\}`,
    pdf: tex`P(X = k) = \dfrac{1}{n}`,
    cdf: tex`F(k) = \dfrac{\lfloor k \rfloor - a + 1}{n}`,
    mean: tex`\dfrac{a+b}{2}`,
    variance: tex`\dfrac{n^2-1}{12}`,
    skewness: tex`0`,
    kurtosis: tex`-\dfrac{6(n^2+1)}{5(n^2-1)}`,
    median: tex`\dfrac{a+b}{2}`,
    mode: tex`\text{every } k \in \{a, \dots, b\}`,
    entropy: tex`\ln n`,
    mgf: tex`\dfrac{e^{at}-e^{(b+1)t}}{n\left(1-e^{t}\right)}`,
  },
};
