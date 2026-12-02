import type { UnivariateDistribution } from '../types';

const tex = String.raw;

export const bernoulli: UnivariateDistribution = {
  id: 'bernoulli',
  kind: 'discrete',
  params: [{ key: 'p', symbol: 'p', min: 0.01, max: 0.99, step: 0.01, default: 0.3 }],
  support: () => [0, 1],
  domain: () => [0, 1],
  pdf: (k, p) => (k === 0 ? 1 - p.p : k === 1 ? p.p : 0),
  cdf: (x, p) => (x < 0 ? 0 : x < 1 ? 1 - p.p : 1),
  sample: (rng, p) => (rng() < p.p ? 1 : 0),
  stats: (p) => {
    const q = 1 - p.p;
    return {
      mean: p.p,
      variance: p.p * q,
      skewness: (q - p.p) / Math.sqrt(p.p * q),
      kurtosis: (1 - 6 * p.p * q) / (p.p * q),
      mode: p.p > 0.5 ? 1 : p.p < 0.5 ? 0 : [0, 1],
    };
  },
  formulas: {
    notation: tex`X \sim \operatorname{Bernoulli}(p)`,
    parameters: tex`0 \le p \le 1,\quad q = 1-p`,
    support: tex`k \in \{0, 1\}`,
    pdf: tex`P(X = k) = p^k (1-p)^{1-k}`,
    cdf: tex`F(k) = \begin{cases} 0 & k < 0 \\ 1-p & 0 \le k < 1 \\ 1 & k \ge 1 \end{cases}`,
    mean: tex`p`,
    variance: tex`p(1-p)`,
    skewness: tex`\dfrac{1-2p}{\sqrt{p(1-p)}}`,
    kurtosis: tex`\dfrac{1-6p(1-p)}{p(1-p)}`,
    median: tex`0 \ (p < \tfrac12),\quad 1 \ (p > \tfrac12)`,
    mode: tex`0 \ (p < \tfrac12),\quad 1 \ (p > \tfrac12)`,
    entropy: tex`-p\ln p - (1-p)\ln(1-p)`,
    mgf: tex`1 - p + p e^{t}`,
  },
};
