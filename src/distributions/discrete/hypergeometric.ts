import { lchoose } from '../../math/special';
import { cdfFromPmf, momentsBySummation } from '../core';
import type { Params, UnivariateDistribution } from '../types';

const tex = String.raw;

const support = (p: Params): [number, number] => [
  Math.max(0, p.n + p.K - p.N),
  Math.min(p.n, p.K),
];

const pmf = (k: number, p: Params) => {
  const [lo, hi] = support(p);
  if (!Number.isInteger(k) || k < lo || k > hi) return 0;
  return Math.exp(lchoose(p.K, k) + lchoose(p.N - p.K, p.n - k) - lchoose(p.N, p.n));
};

export const hypergeometric: UnivariateDistribution = {
  id: 'hypergeometric',
  kind: 'discrete',
  params: [
    { key: 'N', symbol: 'N', min: 5, max: 100, step: 1, default: 50, integer: true },
    { key: 'K', symbol: 'K', min: 1, max: 100, step: 1, default: 20, integer: true },
    { key: 'n', symbol: 'n', min: 1, max: 100, step: 1, default: 10, integer: true },
  ],
  constrain: (p) => ({ ...p, K: Math.min(p.K, p.N), n: Math.min(p.n, p.N) }),
  support,
  domain: (p) => [0, Math.max(1, support(p)[1])],
  pdf: pmf,
  cdf: cdfFromPmf(pmf, support),
  stats: (p) => {
    const [lo, hi] = support(p);
    const numeric = momentsBySummation((k) => pmf(k, p), lo, hi);
    const ratio = p.K / p.N;
    return {
      mean: p.n * ratio,
      variance: (p.n * ratio * (1 - ratio) * (p.N - p.n)) / (p.N - 1),
      skewness: numeric.skewness,
      kurtosis: numeric.kurtosis,
      mode: Math.min(hi, Math.max(lo, Math.floor(((p.n + 1) * (p.K + 1)) / (p.N + 2)))),
    };
  },
  formulas: {
    notation: tex`X \sim \operatorname{Hypergeometric}(N, K, n)`,
    parameters: tex`N \ \text{(population)},\quad K \le N \ \text{(successes in it)},\quad n \le N \ \text{(draws)}`,
    support: tex`k \in \{\max(0,\, n+K-N),\ \dots,\ \min(n, K)\}`,
    pdf: tex`P(X = k) = \dfrac{\binom{K}{k}\binom{N-K}{n-k}}{\binom{N}{n}}`,
    cdf: tex`F(k) = \sum_{i \le k} \dfrac{\binom{K}{i}\binom{N-K}{n-i}}{\binom{N}{n}}`,
    mean: tex`n\dfrac{K}{N}`,
    variance: tex`n\,\dfrac{K}{N}\left(1-\dfrac{K}{N}\right)\dfrac{N-n}{N-1}`,
    skewness: tex`\dfrac{(N-2K)\sqrt{N-1}\,(N-2n)}{\sqrt{nK(N-K)(N-n)}\,(N-2)}`,
    kurtosis: tex`\text{lengthy closed form (value computed numerically)}`,
    median: tex`\text{no closed form}`,
    mode: tex`\left\lfloor \dfrac{(n+1)(K+1)}{N+2} \right\rfloor`,
    entropy: tex`\text{no closed form}`,
    mgf: tex`\text{no simple closed form}`,
  },
};
